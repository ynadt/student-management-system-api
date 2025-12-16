import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export const asyncHandler =
    (fn: Function) =>
        async (req: Request, res: Response, next: NextFunction) => {
            try {
                await fn(req, res, next);
            } catch (err) {
                if (err instanceof ZodError) {
                    return res.status(400).json({
                        message: 'Validation error',
                        errors: err.errors
                    });
                }

                next(err);
            }
        };
