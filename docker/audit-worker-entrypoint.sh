#!/bin/sh
set -e

cd /app/apps/audit-worker
node /app/node_modules/prisma/build/index.js migrate deploy --schema=prisma/schema.prisma
cd /app
exec node apps/audit-worker/dist/main.js
