/** Removes the containers that playwright.config.ts started, and only those. */
import { execFileSync } from 'node:child_process';

/** Arguments for Docker, run from this folder. */
export const compose = ['compose', '-p', 'leave-e2e', '-f', '../docker-compose.test.yml'];

export default function stopApp(): void {
  execFileSync('docker', [...compose, 'down', '--volumes'], { cwd: __dirname, stdio: 'inherit' });
}
