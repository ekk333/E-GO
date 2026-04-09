import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/error';
import { httpLogger, requestLogger } from './middleware/logger';
import { rateLimiter } from './middleware/rateLimit';
import config from './config';
import { testConnection } from './config/database';

const app = express();

app.use(helmet());
app.use(cors({
  origin: config.security.corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-Id']
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(httpLogger);
app.use(requestLogger);
app.use(rateLimiter);

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    await testConnection();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.warn('⚠️  Database connection failed, server will start without database');
    console.warn('   Error:', (error as Error).message);
    console.warn('   API endpoints requiring database will return errors');
    console.warn('');
  }

  app.listen(config.port, () => {
    console.log(`
      🚀 Server is running!
      🔗 Environment: ${config.env}
      📍 URL: http://localhost:${config.port}
      🔑 API Base: http://localhost:${config.port}/api
      ❤️  Health Check: http://localhost:${config.port}/api/health
    `);
  });
};

if (require.main === module) {
  startServer();
}

export default app;