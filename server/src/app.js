import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { sendSuccess } from './shared/apiResponse.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use('/api', limiter);

  app.get('/api/v1/health', (_req, res) => {
    return sendSuccess(res, {
      message: 'StackIt API is running',
      data: {
        status: 'ok',
        mockAuth: env.useMockAuth,
        timestamp: new Date().toISOString()
      }
    });
  });

  // Developer A routes will be mounted here
  // Developer B routes will be mounted here

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
