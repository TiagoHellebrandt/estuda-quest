// Onde está o Chrome do npm run screens. O playwright-core não baixa navegador.
import { existsSync } from 'node:fs';

export const CHROME_PATHS = [
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

/**
 * O Chrome do CHROME_PATH; sem ele, o primeiro instalado (Linux ou macOS).
 * @param {Record<string, string | undefined>} env
 * @param {(path: string) => boolean} exists
 */
export function chromePath(env = process.env, exists = existsSync) {
  if (env.CHROME_PATH) return env.CHROME_PATH;
  return CHROME_PATHS.find((path) => exists(path)) ?? CHROME_PATHS[0];
}
