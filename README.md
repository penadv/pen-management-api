# Pen Management API

A TypeScript rewrite of the Pen Management backend, built with Express 5, Postgres and Vitest. The original backend is a Django REST API. The goal is not a line-by-line port: each route is kept, fixed, improved or dropped on purpose, and a contract test suite makes sure the behaviour that must stay the same does.

This is a learning project, built in small tickets with tests and CI from the start.

## Status

| Route                   | State                                         |
| ----------------------- | --------------------------------------------- |
| `GET /health`           | Done                                          |
| `GET /health/db`        | Done                                          |
| `GET /api/v1/org-data/` | Done, passes the parity test                  |
| Auth (login, refresh)   | Next: password hashes, then login, then JWTs  |
| Everything else         | Not started, see `contract/routes.json`       |

## Requirements

- Node.js 24 or newer (see `.nvmrc`)
- Docker, for the local Postgres database

## Getting started

```bash
cp .env.example .env
docker compose up -d db
npm install
npm run dev
```

The API listens on `http://localhost:3000`. The settings in `.env.example` are local development values only.

To run the whole stack in Docker instead (the API image and the database), use `docker compose up --build`. Do not run it together with `npm run dev`: both use port 3000.

## Scripts

| Command                    | What it does                                                 |
| -------------------------- | ------------------------------------------------------------ |
| `npm run dev`              | Start the server with reload on changes                      |
| `npm run build`            | Compile TypeScript to `dist/`                                |
| `npm start`                | Run the compiled server                                      |
| `npm run lint`             | ESLint                                                       |
| `npm run format`           | Prettier, write changes                                      |
| `npm test`                 | Unit and route tests, including the parity test              |
| `npm run test:integration` | Integration tests, they need the database from `docker compose` |
| `npm run check`            | Lint, build, format check and tests: the same as CI          |
| `npm run contract:capture` | Record golden responses from the reference Django app        |

## Project layout

```text
src/            Express app, config, errors, logging, database access
src/tests/      Vitest tests (unit, route, parity, integration)
contract/       The contract with the original Django API
  routes.json     Every route the Django API serves (generated)
  decisions.json  Keep, fix, improve or drop, per route
  cases.json      Requests to record against Django
  golden/         Recorded Django responses
  parity-skip.json  Golden cases that are skipped, with a reason
  tools/          Scripts that generate or record the files above
```

## How the contract testing works

The Django API stays the reference while the routes move over. Three pieces keep the rewrite honest:

1. **Route inventory.** `contract/routes.json` lists every Django route (methods, path, view, authentication, permissions). `contract/decisions.json` records what happens to each route that has been ported.
2. **Golden responses.** A script sends the requests in `contract/cases.json` to a running reference Django and saves the answers in `contract/golden/`.
3. **Parity test.** `src/tests/parity.test.ts` sends the same requests to the Express app and compares status, `content-type` media type and body with the golden files. It needs no Django, database or network.

A case in `contract/parity-skip.json` is skipped and its reason shows in the test name. Use "not yet ported" for a route that is not ported, and "deliberate: ..." for a difference that stays on purpose.

### Add or port a case

- To add a case: add it to `contract/cases.json`, run the capture, read the new golden file, and run `npm test`.
- To port a route: remove its line from `contract/parity-skip.json`, watch the test fail, write the route until it passes, and add it to `contract/decisions.json`.

Only GET and POST requests are supported by the parity test so far. Any other method stops the test with an error.

### Regenerate the route inventory

Run this from the Django repository, with the Python environment of that project. Use `git archive main` into a temporary folder to inventory exactly `main`:

```bash
python ../pen-management-api/contract/tools/dump_routes.py --out ../pen-management-api/contract/routes.json
```

The script is read-only and never touches a database.

### Run the reference Django locally

The reference is `main` of the Django repository, run in Docker with its default sqlite settings. `git archive` exports only tracked files, so no real data, `.env` or local database comes along. Never record against staging or production.

From the Django folder (it listens on `http://localhost:8000`):

```bash
export DJANGO_DIR=/tmp/django-main
rm -rf $DJANGO_DIR && mkdir -p $DJANGO_DIR
git archive main | tar -x -C $DJANGO_DIR
docker run -d --name django-ref -p 8000:8000 -v $DJANGO_DIR:/app -w /app python:3.13-slim \
  sh -c "pip install -q -r requirements.txt && python manage.py migrate --noinput && python manage.py runserver 0.0.0.0:8000"
```

The first start installs the requirements and migrates an empty database, so it takes a minute or two. Wait until this answers `200`:

```bash
curl --fail --retry 60 --retry-delay 5 --retry-all-errors http://localhost:8000/health/
```

Stop and remove it when you are done:

```bash
docker rm -f django-ref
```

### Record golden responses

`contract/cases.json` lists the requests to record: a name, a method, a path, and optionally headers and a body. The script writes `contract/golden/<name>.json` with the request and the response status, `content-type` and body (parsed JSON when it is JSON). A not-found answer records only its status.

With the reference Django running:

```bash
npm run contract:capture
```

Use another address with `DJANGO_URL=http://localhost:9000 npm run contract:capture`. Capturing twice must give no diff in `contract/golden`. Read every new golden file before you commit it: a wrong request records a wrong answer.

## License

[MIT](LICENSE)
