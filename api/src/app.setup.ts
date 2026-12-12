import { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { raw } from 'express';
import { originCheck, requestLog } from './common/request-security';
import { AppConfig, CONFIG } from './config';

/** The middleware used by the running API and by the API tests. */
export function configureApp(app: INestApplication): INestApplication {
  const { webOrigin } = app.get<AppConfig>(CONFIG);
  app.use(requestLog, originCheck(webOrigin), cookieParser());
  // A photo arrives as the file itself. A larger one is refused like any unreadable body.
  app.use('/profile/photo', raw({ type: () => true, limit: '1mb' }));
  app.enableShutdownHooks();
  return app;
}
