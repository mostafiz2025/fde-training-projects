/**
 * With BASE_URL set, the tests use the application already running there.
 * Without it, this starts a fresh copy (database, API and web) from docker-compose.test.yml.
 */
import { defineConfig } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { compose } from './stop-app';

const startsApp = !process.env.BASE_URL;
const address = 'http://localhost:3200';

if (startsApp) {
  // Made for one run and never written down. The test workers inherit them.
  const random = () => randomBytes(24).toString('hex');
  process.env.TEST_DB_PASSWORD ||= random();
  process.env.TEST_JWT_SECRET ||= random();
  process.env.TEST_SEED_PASSWORD ||= random();
  process.env.SEED_PASSWORD = process.env.TEST_SEED_PASSWORD;
  process.env.TEST_WEB_ORIGIN = address;
  process.env.TEST_WEB_PORT = new URL(address).port;
}

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: { baseURL: process.env.BASE_URL ?? address, trace: 'retain-on-failure' },
  webServer: startsApp
    ? {
        command: `docker ${compose.join(' ')} up --build --force-recreate --always-recreate-deps web`,
        url: `${address}/login`,
        timeout: 600_000,
        reuseExistingServer: false,
      }
    : undefined,
  globalTeardown: startsApp ? './stop-app.ts' : undefined,
});
