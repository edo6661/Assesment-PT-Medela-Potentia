# PT Medela Potentia — WFH Attendance

Monorepo scaffold (Scope 01). Requires **Node.js 26+**.

```bash
cp .env.example .env
docker compose up -d
npm install
npm run api:dev      # http://localhost:3000
npm run worker:dev
npm run web:dev      # http://localhost:5173
```

Infra: Postgres main `:5432`, Postgres audit `:5433`, RabbitMQ `:5672` / management `:15672`.
