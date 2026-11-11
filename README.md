**Pen Management API rewritten in TS**

***To start the project***
cp .env.example .env
docker compose up -d
npm run dev
npm run check (This will include running the tests except for the integration tests)
npm run test:integration (This will run only the integration tests and it needs the compose DB)