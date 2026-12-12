import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** The OpenAPI document, read from the routes of the running application. */
export function buildDocument(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Acme Textiles Leave Management API')
    .setDescription(
      'JSON in and out, except the letter, which is a PDF. Errors hold a message and, for fields, an errors list. ' +
        'Every request other than GET and HEAD needs an Origin header equal to WEB_ORIGIN.',
    )
    .setVersion('1.0.0')
    .addCookieAuth('session', { type: 'apiKey', in: 'cookie' }, 'session')
    .build();
  return SwaggerModule.createDocument(app, config, { operationIdFactory: (_controller, method) => method });
}
