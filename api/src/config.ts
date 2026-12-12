export const CONFIG = Symbol('CONFIG');

export interface AppConfig {
  jwtSecret: string;
  sessionHours: number;
  webOrigin: string;
  chromiumPath: string;
}

/** The API does not start with a missing or example secret. */
export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const jwtSecret = env.JWT_SECRET ?? '';
  if (jwtSecret.length < 32 || jwtSecret.startsWith('change-me')) {
    throw new Error('Set JWT_SECRET to your own value of at least 32 characters.');
  }
  return {
    jwtSecret,
    sessionHours: Number(env.SESSION_HOURS) || 8,
    webOrigin: env.WEB_ORIGIN || 'http://localhost:3000',
    chromiumPath: env.CHROMIUM_PATH || '/usr/bin/chromium',
  };
}
