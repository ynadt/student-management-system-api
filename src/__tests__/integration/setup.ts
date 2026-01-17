process.env.JWT_SECRET = 'test-secret';

import request from 'supertest';
import app from '../../app';

export const api = request(app);

jest.mock('express-status-monitor', () => {
    return () => (_req: any, _res: any, next: any) => next();
});

