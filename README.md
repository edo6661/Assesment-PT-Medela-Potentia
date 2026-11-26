# PT Medela Potentia — WFH Attendance & Employee Monitoring

Full-stack assessment app with an **Employee Portal** (`/portal`), **Admin HRD** (`/admin`), NestJS REST API + Socket.io, and a separate audit worker that writes profile-change logs to an isolated Postgres database via RabbitMQ.

## Stack

| Layer            | Choice                                        |
| ---------------- | --------------------------------------------- |
| Runtime          | Node.js 26 LTS                                |
| API              | NestJS + Prisma + PostgreSQL (main)           |
| Audit worker     | NestJS consumer + PostgreSQL (audit)          |
| Queue / realtime | RabbitMQ 4 + Socket.io                        |
| Web              | React 19 + Vite + Tailwind CSS v4 + shadcn/ui |
| Auth             | JWT access token (8h) + role claims           |
| Orchestration    | Docker Compose                                |

## Architecture

```
[React Web /portal] ----\
                         +---> [NestJS API] ---> [Postgres Main]
[React Web /admin ] ----/         |    \
                                  |     +--> [Socket.io] --> Admin browser
                                  v
                            [RabbitMQ]
                                  |
                                  v
                         [audit-worker] ---> [Postgres Audit]
```

## Repository structure

```
pt-medela-potentia/
├── apps/
│   ├── api/             # NestJS REST + Socket.io gateway
│   ├── audit-worker/    # RabbitMQ consumer → audit DB
│   └── web/             # React (portal + admin)
├── docker/              # entrypoints, nginx, rabbitmq.conf
├── docs/plan/           # architecture & acceptance docs
├── docker-compose.yml
├── .env.example
└── README.md
```

## Ports

| Service             | Host port |
| ------------------- | --------- |
| Web                 | `5173`    |
| API                 | `3000`    |
| Postgres main       | `5432`    |
| Postgres audit      | `5433`    |
| RabbitMQ AMQP       | `5672`    |
| RabbitMQ management | `15672`   |

## Quick start (Docker — recommended)

Requires Docker Desktop / Docker Compose v2.

```bash
cp .env.example .env
docker compose up --build -d
```

What happens on boot:

1. Infra healthchecks (Postgres ×2, RabbitMQ)
2. **API** runs main DB `prisma migrate deploy` + seed upsert, then listens on container port `3000`
3. **audit-worker** runs audit DB migrations, then consumes `audit.profile_events`
4. **web** serves the SPA on `:5173` (nginx)

Seed accounts are upserted every time the API container starts (passwords/profile fields for the three demo users are reset to the table below).

Open:

- App: [http://localhost:5173](http://localhost:5173)
- API health: [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health)
- RabbitMQ management: [http://localhost:15672](http://localhost:15672) (`guest` / `guest`)

Stop:

```bash
docker compose down
```

Photo uploads persist in the `api_uploads` Docker volume across API restarts.

### Docker env notes

- Copy `.env.example` → `.env` and adjust secrets if needed.
- Inside Compose, API/worker use **service hostnames** (`postgres-main`, `postgres-audit`, `rabbitmq`), not `localhost`. Compose overrides `DATABASE_URL` / `AUDIT_DATABASE_URL` / `RABBITMQ_URL` for those containers.
- Browser still calls the API at `VITE_API_URL=http://localhost:3000` (baked into the web image at build time).
- Host `API_PORT` only changes the published host port (`host:3000` inside the container stays fixed). Same idea for `WEB_PORT` → container nginx `:80`.
- If host port `5432` (or others) is already taken, change `POSTGRES_MAIN_PORT` (and matching local `DATABASE_URL` if you also run apps on the host). Container-to-container traffic is unaffected.

## Local development (hybrid)

Run only infra in Docker; run Node apps on the host (Node **26+**).

```bash
cp .env.example .env
docker compose up -d postgres-main postgres-audit rabbitmq
npm install
npm run prisma:migrate
npm run prisma:seed
npm run prisma:migrate:audit
npm run api:dev      # http://localhost:3000
npm run worker:dev
npm run web:dev      # http://localhost:5173
```

### Prisma scripts

```bash
npm run prisma:generate
npm run prisma:migrate                 # migrate dev (main)
npm run prisma:migrate:deploy         # migrate deploy (main)
npm run prisma:seed
npm run prisma:generate:audit
npm run prisma:migrate:audit          # migrate dev (audit)
npm run prisma:migrate:deploy:audit   # migrate deploy (audit)
```

## Seed accounts

| Email                    | Password       | Role      |
| ------------------------ | -------------- | --------- |
| `admin@medela.local`     | - `Admin123!`  | HRD_ADMIN |
| `employee1@medela.local` | `Employee123!` | EMPLOYEE  |
| `employee2@medela.local` | `Employee123!` | EMPLOYEE  |

Passwords are stored as bcrypt hashes (cost 10). Seed is idempotent (upsert).

## Main user flows

- **Employee** (`/portal`): profile (phone / photo / password), check-in & check-out, attendance summary (default: month-to-date, Asia/Jakarta).
- **Admin** (`/admin`): employee create/update (no hard delete; deactivate via `isActive`), attendance monitor (read-only), realtime toast when an employee updates profile.

Profile field changes publish one RabbitMQ message + one Socket.io event per changed `eventType` (`PROFILE_PHONE_UPDATED`, `PROFILE_PHOTO_UPDATED`, `PASSWORD_CHANGED`). Audit payloads never include password plain/hash.

## Environment

All variables are listed in `.env.example` and documented in `docs/plan/ENV_SPEC.md`. Do not commit `.env`.

## Smoke test

After the stack is up, follow `docs/plan/SMOKE_TEST.md`.
