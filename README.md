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
Record the commit you are running (the capture script needs it):
git rev-parse main
Stop and remove it when you are done:
docker rm -f django-ref
