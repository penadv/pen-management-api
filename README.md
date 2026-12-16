**Pen Management API rewritten in TS**

***To start the project***
cp .env.example .env
docker compose up -d
npm run dev
npm run check (This will include running the tests except for the integration tests)
npm run test:integration (This will run only the integration tests and it needs the compose DB)
***Contract (Django API route inventory)***
`contract/routes.json` lists every route the Django API serves (methods, path, view, authentication, permissions). It is generated, read-only and never touches a database.
Regenerate it from the Django folder, using the Python environment that runs the Django project (use `git archive main` into a temp folder to inventory exactly `main`):
python ../pen-management-api/contract/tools/dump_routes.py --out ../pen-management-api/contract/routes.json

***Run Django locally (reference API for golden responses)***
The reference Django is `main` of the Django repo, run in Docker on its default sqlite settings. `git archive` exports only tracked files, so no real data, `.env` or local `db.sqlite3` comes along, and the Django repo is not changed. Never record against staging or production.
Start it from the Django folder (it listens on http://localhost:8000):
export DJANGO_DIR=/tmp/django-main
rm -rf $DJANGO_DIR && mkdir -p $DJANGO_DIR
git archive main | tar -x -C $DJANGO_DIR
docker run -d --name django-ref -p 8000:8000 -v $DJANGO_DIR:/app -w /app python:3.13-slim sh -c "pip install -q -r requirements.txt && python manage.py migrate --noinput && python manage.py runserver 0.0.0.0:8000"
The first start installs the requirements and migrates an empty sqlite database, so it takes a minute or two. Wait until this answers `200`:
curl --fail --retry 60 --retry-delay 5 --retry-all-errors http://localhost:8000/health/
Stop and remove it when you are done:
docker rm -f django-ref

***Capture golden responses***
`contract/cases.json` lists the requests to record (a name, a method, a path, and optionally headers and a body). The capture script sends each one to the running reference Django and writes `contract/golden/<name>.json`: the request, and the response status, `content-type` and body (parsed JSON when it is JSON). A not-found answer records only its status.
With the reference Django running (see above):
npm run contract:capture
Use another address with `DJANGO_URL=http://localhost:9000 npm run contract:capture`. Capturing twice must give no diff in `contract/golden`. Look at every new golden file before you commit it: a wrong request records a wrong answer.

***Parity test (Express against the golden files)***
`src/tests/parity.test.ts` sends the request in every `contract/golden/<name>.json` to the Express app and compares the status, the `content-type` media type and the body (headers and body only when the golden file has them). It needs no Django, database or network, and it runs in `npm test`.
`contract/parity-skip.json` maps a case name to a one-sentence reason. A listed case is skipped and the reason shows in the test name. Use "not yet ported" for a route that is not ported, and "deliberate: ..." for a difference that stays on purpose.
To add a case: add it to `contract/cases.json`, run the capture, check the new golden file, and run `npm test`. To port a route: remove its line from `contract/parity-skip.json`, watch the test fail, write the route until it passes, and add the route to `contract/decisions.json`.
Only GET and POST requests are supported so far, and the test stops with an error for any other method.
