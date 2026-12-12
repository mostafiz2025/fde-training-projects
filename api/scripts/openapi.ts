/** Writes docs/api/openapi.yaml from the code. Run with: npm run openapi */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { stringify } from 'yaml';
import { AppModule } from '../src/app.module';
import { buildDocument } from '../src/openapi/document';

async function main(): Promise<void> {
  // Nothing is signed here; the application only needs some secret in order to load.
  process.env.JWT_SECRET ||= randomBytes(32).toString('hex');
  const app = await NestFactory.create(AppModule, { logger: false });
  const document = JSON.parse(JSON.stringify(buildDocument(app)));
  writeFileSync(resolve(process.cwd(), '../docs/api/openapi.yaml'), stringify(document, { aliasDuplicateObjects: false }));
  await app.close();
}

void main();
