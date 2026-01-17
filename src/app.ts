import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import statusMonitor from 'express-status-monitor';
import compression from 'compression';

import authRoutes from './routes/auth.routes';
import gradesRoutes from './routes/grades.routes';
import subjectsRoutes from './routes/subjects.routes';

import { errorHandler } from './middleware/errorHandler.middleware';
import { requestLogger } from './middleware/requestLogger.middleware';
import { authMiddleware } from './middleware/auth.middleware';
import { requireRole } from './middleware/requireRole.middleware';

import { swaggerSpec } from './swagger/swagger';

const app = express();

app.use(requestLogger);

app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true
    })
);

app.use(compression());
app.use(express.json());

app.use(
    '/status',
    authMiddleware,
    requireRole(['admin']),
    statusMonitor()
);


app.use('/auth', authRoutes);
app.use('/grades', gradesRoutes);
app.use('/subjects', subjectsRoutes);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(errorHandler);

export default app;
