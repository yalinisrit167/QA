import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { sendSuccess } from './shared/apiResponse.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import questionsRoutes from './modules/questions/questions.routes.js';
import answersRoutes from './modules/answers/answers.routes.js';
import tagsRoutes from './modules/tags/tags.routes.js';
import votesRoutes from './modules/votes/votes.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';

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

  // Developer A routes
  app.use('/api/v1/questions', questionsRoutes);
  app.use('/api/v1', answersRoutes);
  app.use('/api/v1/tags', tagsRoutes);
  app.use('/api/v1', votesRoutes);
  app.use('/api/v1', analyticsRoutes);

  // Developer B routes will be mounted here

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
