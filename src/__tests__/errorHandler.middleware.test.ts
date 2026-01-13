import { errorHandler } from '../middleware/errorHandler.middleware';
import { logger } from '../logger/logger';

jest.mock('../logger/logger', () => ({
    logger: {
        warn: jest.fn(),
        error: jest.fn()
    }
}));

describe('errorHandler middleware', () => {
    const res: any = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };

    it('handles ZodError with 400', () => {
        const err = {
            name: 'ZodError',
            errors: [{ message: 'Invalid input' }]
        };

        errorHandler(err, {}, res, jest.fn());

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith(err.errors);
        expect(logger.warn).toHaveBeenCalled();
    });

    it('handles custom error with statusCode', () => {
        const err: any = new Error('Not found');
        err.statusCode = 404;

        errorHandler(err, {}, res, jest.fn());

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'Not found' });
        expect(logger.error).toHaveBeenCalled();
    });
});
