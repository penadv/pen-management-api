"""Dump every route of the Django API to a JSON file. Read-only.

Run it from the Django project folder (the one with manage.py), using the
Python environment that can run the Django project:

    python <path>/dump_routes.py --out <path>/contract/routes.json

It only reads Django's URL configuration. It never connects to a database,
never sends a request and never changes the Django repo. Use the default
(local, sqlite) settings: do not point it at staging or production.
"""

import argparse
import json
import os
import re
import sys
from collections import Counter

import django

sys.path.insert(0, os.getcwd())
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "penmanagement.settings")
django.setup()

from django.urls import URLResolver, get_resolver  # noqa: E402
from django.urls.resolvers import RegexPattern  # noqa: E402
from rest_framework.views import APIView  # noqa: E402

# Only these prefixes belong to the API contract. The admin site, static
# files and media files are out of scope.
API_PREFIXES = ("api/v1/", "health/")


def clean_regex(regex: str) -> str:
    """Turn a router regex like ^items/(?P<pk>[^/.]+)/$ into items/<pk>/."""
    text = re.sub(r"\(\?P<(\w+)>[^)]*\)", r"<\1>", regex)
    text = text.replace("\\.", ".")
    return text.removeprefix("^").removesuffix("$")


def pattern_text(pattern) -> str:
    text = str(pattern)
    return clean_regex(text) if isinstance(pattern, RegexPattern) else text


def walk(patterns, prefix=""):
    """Yield (full_path, URLPattern) for every leaf route, following includes."""
    for item in patterns:
        if isinstance(item, URLResolver):
            yield from walk(item.url_patterns, prefix + pattern_text(item.pattern))
        else:
            yield prefix + pattern_text(item.pattern), item


def class_name(obj) -> str:
    """A stable name for an auth/permission class, including `A | B` and `~A`."""
    operator = getattr(obj, "operator_class", None)
    if operator is not None:
        parts = [
            class_name(getattr(obj, attr))
            for attr in ("op1_class", "op2_class")
            if hasattr(obj, attr)
        ]
        if len(parts) == 1:
            return f"{operator.__name__} {parts[0]}"
        return f"({f' {operator.__name__} '.join(parts)})"
    return getattr(obj, "__name__", None) or type(obj).__name__


def describe(path: str, route) -> dict:
    callback = route.callback
    actions = getattr(callback, "actions", None)  # set on ViewSets only
    view_cls = getattr(callback, "cls", None) or getattr(callback, "view_class", None)

    entry = {
        "path": "/" + path,
        "name": route.name,
        "view": f"{callback.__module__}.{callback.__qualname__}",
        "kind": "other",
        "methods": [],
        "authentication": None,
        "permissions": None,
        "dynamic_permissions": False,
        "pagination": None,
        "public": None,
    }
    if view_cls is None:
        return entry  # a plain Django view: recorded, not analysed

    entry["view"] = f"{view_cls.__module__}.{view_cls.__name__}"
    if actions is not None:
        entry["kind"] = "viewset"
        methods = list(actions)
    else:
        methods = [
            m
            for m in view_cls.http_method_names
            if m != "options" and hasattr(view_cls, m)
        ]
        # @api_view wraps a function in a class whose methods are all "handler".
        is_function = any(
            getattr(getattr(view_cls, m), "__name__", "") == "handler" for m in methods
        )
        entry["kind"] = "function" if is_function else "class"
    entry["methods"] = sorted(m.upper() for m in methods)

    if issubclass(view_cls, APIView):
        permissions = [class_name(c) for c in view_cls.permission_classes]
        entry["authentication"] = [class_name(c) for c in view_cls.authentication_classes]
        entry["permissions"] = permissions
        # get_permissions() overridden: the real rule can differ per action.
        entry["dynamic_permissions"] = (
            view_cls.get_permissions is not APIView.get_permissions
        )
        pagination = getattr(view_cls, "pagination_class", None)
        entry["pagination"] = class_name(pagination) if pagination else None
        # DRF default permission is AllowAny, so "no permissions" is public too.
        entry["public"] = not permissions or permissions == ["AllowAny"]
    return entry


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", required=True, help="where to write routes.json")
    args = parser.parse_args()

    entries, seen, duplicates = [], set(), set()
    for path, route in walk(get_resolver().url_patterns):
        if (
            "(?P<format>" in path
            or "drf_format_suffix" in path
            or not path.startswith(API_PREFIXES)
        ):
            # Skip the .json/.api suffix twins that DRF routers add.
            continue
        if path in seen:
            duplicates.add(path)
        seen.add(path)
        entries.append(describe(path, route))

    entries.sort(key=lambda e: (e["path"], e["methods"], e["view"]))
    with open(args.out, "w", encoding="utf-8") as handle:
        json.dump(entries, handle, indent=2, sort_keys=True)
        handle.write("\n")

    per_app = Counter(e["view"].split(".")[0] for e in entries)
    print(f"{len(entries)} routes written to {args.out}", file=sys.stderr)
    for app, count in sorted(per_app.items()):
        print(f"  {app}: {count}", file=sys.stderr)
    print("Public routes:", file=sys.stderr)
    for entry in entries:
        if entry["public"]:
            print(f"  {','.join(entry['methods']) or '-':<22} {entry['path']}", file=sys.stderr)
    if duplicates:
        print("Same path registered more than once:", file=sys.stderr)
        for path in sorted(duplicates):
            print(f"  /{path}", file=sys.stderr)


if __name__ == "__main__":
    main()
