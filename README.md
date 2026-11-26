# PT Medela Potentia — WFH Attendance

Monorepo scaffold. Requires **Node.js 26+**.

```bash
cp .env.example .env
docker compose up -d
npm install
npm run prisma:migrate
npm run prisma:seed
npm run prisma:migrate:audit
npm run api:dev      # http://localhost:3000
npm run worker:dev
npm run web:dev      # http://localhost:5173
```

Infra (host ports from `.env`): Postgres main (`POSTGRES_MAIN_PORT`, default `5432`), Postgres audit (`5433`), RabbitMQ (`5672` / management `15672`).

If host port `5432` is already used by another Postgres, set `POSTGRES_MAIN_PORT` and matching `DATABASE_URL` in `.env`, then recreate compose.

## Seed accounts

| Email | Password | Role |
| --- | --- | --- |
| `admin@medela.local` | `Admin123!` | HRD_ADMIN |
| `employee1@medela.local` | `Employee123!` | EMPLOYEE |
| `employee2@medela.local` | `Employee123!` | EMPLOYEE |

Passwords are stored as bcrypt hashes (cost 10).

## Prisma scripts

```bash
npm run prisma:generate
npm run prisma:migrate          # migrate dev (main DB)
npm run prisma:migrate:deploy   # migrate deploy (main DB)
npm run prisma:seed
npm run prisma:generate:audit
npm run prisma:migrate:audit          # migrate dev (audit DB)
npm run prisma:migrate:deploy:audit   # migrate deploy (audit DB)
```
