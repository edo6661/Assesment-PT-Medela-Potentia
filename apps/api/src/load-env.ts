import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

let loaded = false;

export function loadRootEnv(): void {
  if (loaded) {
    return;
  }

  const candidates = [
    resolve(process.cwd(), '.env'),
    resolve(process.cwd(), '../../.env'),
  ];

  for (const filePath of candidates) {
    if (existsSync(filePath)) {
      process.loadEnvFile(filePath);
      loaded = true;
      return;
    }
  }

  loaded = true;
}

loadRootEnv();
