import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { logger } from '../logger/logger';

export const requestLogger = (
    req: Request & { id?: string },
    res: Response,
    next: NextFunction
) => {
    req.id = randomUUID();
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;

        logger.info('HTTP request', {
            requestId: req.id,
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            durationMs: duration
        });
    });

    next();
};
