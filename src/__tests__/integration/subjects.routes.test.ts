import { api } from './setup';
import prisma from '../../prisma';
import jwt from 'jsonwebtoken';

jest.mock('../../prisma', () => ({
    __esModule: true,
    default: require('../__mocks__/prisma').default
}));

const sign = (payload: object) =>
    jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '1h' });

describe('Subjects routes (integration)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /subjects', () => {
        it('allows authenticated user to get subjects', async () => {
            (prisma.subject.findMany as jest.Mock).mockResolvedValue([]);

            const token = sign({ userId: 1, role: 'student' });

            const res = await api
                .get('/subjects')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it('returns 401 if not authenticated', async () => {
            const res = await api.get('/subjects');
            expect(res.status).toBe(401);
        });
    });

    describe('POST /subjects', () => {
        it('allows admin to create subject', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 2,
                role: { role_name: 'teacher' }
            });

            (prisma.subject.create as jest.Mock).mockResolvedValue({
                id: 1,
                subject_name: 'Math'
            });

            const token = sign({ userId: 99, role: 'admin' });

            const res = await api
                .post('/subjects')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    subject_name: 'Math',
                    teacherId: 2
                });

            expect(res.status).toBe(201);
            expect(res.body.subject_name).toBe('Math');
        });

        it('returns 403 if user is not admin', async () => {
            const token = sign({ userId: 1, role: 'teacher' });

            const res = await api
                .post('/subjects')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    subject_name: 'Physics',
                    teacherId: 2
                });

            expect(res.status).toBe(403);
        });

        it('returns 400 if teacher is invalid', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            const token = sign({ userId: 99, role: 'admin' });

            const res = await api
                .post('/subjects')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    subject_name: 'Biology',
                    teacherId: 123
                });

            expect(res.status).toBe(400);
        });
    });
});
