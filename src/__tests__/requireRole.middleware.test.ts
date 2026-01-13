import { requireRole } from '../middleware/requireRole.middleware';

describe('requireRole middleware', () => {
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

    it('returns 403 if user is missing', () => {
        const req: any = {};
        const res = createRes();

        requireRole(['admin'])(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ message: 'Forbidden' });
        expect(next).not.toHaveBeenCalled();
    });

    it('returns 403 if role is not allowed', () => {
        const req: any = {
            user: { role: 'student' }
        };
        const res = createRes();

        requireRole(['admin'])(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ message: 'Forbidden' });
        expect(next).not.toHaveBeenCalled();
    });

    it('calls next if role is allowed', () => {
        const req: any = {
            user: { role: 'teacher' }
        };
        const res = createRes();

        requireRole(['teacher', 'admin'])(req, res, next);

        expect(next).toHaveBeenCalled();
    });
});
