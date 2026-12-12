/** The committed OpenAPI file matches the routes of the application. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { buildDocument } from '../../src/openapi/document';
import { createApp } from './helpers';

describe('OpenAPI file', () => {
  it('lists every endpoint and matches the code', async () => {
    const app = await createApp();
    const built = JSON.parse(JSON.stringify(buildDocument(app)));
    await app.close();

    const committed = parse(readFileSync(resolve(process.cwd(), '../docs/api/openapi.yaml'), 'utf8'));
    const operations = Object.values(committed.paths as Record<string, object>).flatMap(Object.keys);
    expect(operations).toHaveLength(18);
    expect(committed).toEqual(built);
  });
});
