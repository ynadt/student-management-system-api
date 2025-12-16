import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/jwt.service';

export const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: 'Unauthorized' });

    const token = header.split(' ')[1];

    try {
        const decoded = verifyToken(token) as any;
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ message: 'Invalid token' });
    }
};
