import { authMiddleware } from '../middleware/auth.middleware';
import { verifyToken } from '../services/jwt.service';

jest.mock('../services/jwt.service');

describe('authMiddleware', () => {
    const next = jest.fn();

    const createRes = () => {
        const res: any = {};
        res.status = jest.fn().mockReturnValue(res);
        res.json = jest.fn();
        return res;
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('returns 401 if Authorization header is missing', () => {
        const req: any = { headers: {} };
        const res = createRes();

        authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Unauthorized' });
        expect(next).not.toHaveBeenCalled();
    });

    it('returns 401 if token is invalid', () => {
        (verifyToken as jest.Mock).mockImplementation(() => {
            throw new Error('Invalid token');
        });

        const req: any = {
            headers: {
                authorization: 'Bearer badtoken'
            }
        };
        const res = createRes();

        authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Invalid token' });
        expect(next).not.toHaveBeenCalled();
    });

    it('sets req.user and calls next if token is valid', () => {
        (verifyToken as jest.Mock).mockReturnValue({
            userId: 1,
            role: 'student'
        });

        const req: any = {
            headers: {
                authorization: 'Bearer validtoken'
            }
        };
        const res = createRes();

        authMiddleware(req, res, next);

        expect(req.user).toEqual({
            userId: 1,
            role: 'student'
        });
        expect(next).toHaveBeenCalled();
    });
});
