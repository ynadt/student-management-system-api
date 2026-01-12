import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import statusMonitor from 'express-status-monitor';

import authRoutes from './routes/auth.routes';
import gradesRoutes from './routes/grades.routes';
import subjectsRoutes from './routes/subjects.routes';
import { errorHandler } from './middleware/errorHandler.middleware';
import { requestLogger } from './middleware/requestLogger.middleware';
import { swaggerSpec } from './swagger/swagger';

const app = express();

app.use(statusMonitor());
app.use(requestLogger);

app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true
    })
);

app.use(express.json());

app.use('/auth', authRoutes);
app.use('/grades', gradesRoutes);
app.use('/subjects', subjectsRoutes);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(errorHandler);

export default app;
