import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';

/** Settings shared by the real server and the API tests, so both behave the same. */
export function configureApp(app: INestApplication, env: NodeJS.ProcessEnv = process.env): void {
  app.enableCors({ origin: env.WEB_ORIGIN?.split(',') ?? true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      // A bad field answers 422 and the message names the field.
      errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    }),
  );
}
