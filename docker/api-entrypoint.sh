#!/bin/sh
set -e

export PATH="/app/node_modules/.bin:${PATH}"

cd /app/apps/api
node /app/node_modules/prisma/build/index.js migrate deploy
node /app/node_modules/tsx/dist/cli.mjs prisma/seed.ts
exec node dist/main.js
