import { Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('Request');

/** Method, path, status and duration only: no query, body, cookie or name. */
export function requestLog(req: Request, res: Response, next: NextFunction): void {
  const id = randomUUID().slice(0, 8);
  const started = Date.now();
  const { method, path } = req;
  res.on('finish', () => logger.log(`${id} ${method} ${path} ${res.statusCode} ${Date.now() - started}ms`));
  next();
}

/** Every request that can change something must come from the web application. */
export function originCheck(webOrigin: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.headers.origin === webOrigin) return next();
    res.status(403).json({ message: 'You may not do this.' });
  };
}
