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
