import { api } from './setup';
import prisma from '../../prisma';
import jwt from 'jsonwebtoken';

jest.mock('../../prisma', () => ({
    __esModule: true,
    default: require('../__mocks__/prisma').default
}));

const sign = (payload: object) =>
    jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '1h' });

describe('Grades routes (integration)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /grades', () => {
        it('allows teacher to create grade for own subject', async () => {
            (prisma.subject.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                teacherId: 2
            });

            (prisma.grade.create as jest.Mock).mockResolvedValue({
                id: 10,
                grade: 9
            });

            const token = sign({ userId: 2, role: 'teacher' });

            const res = await api
                .post('/grades')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    studentId: 5,
                    subjectId: 1,
                    grade: 9
                });

            expect(res.status).toBe(201);
            expect(res.body.grade).toBe(9);
        });

        it('returns 403 if teacher does not own subject', async () => {
            (prisma.subject.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                teacherId: 999
            });

            const token = sign({ userId: 2, role: 'teacher' });

            const res = await api
                .post('/grades')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    studentId: 5,
                    subjectId: 1,
                    grade: 8
                });

            expect(res.status).toBe(403);
        });

        it('returns 401 if user is not authenticated', async () => {
            const res = await api.post('/grades').send({
                studentId: 5,
                subjectId: 1,
                grade: 8
            });

            expect(res.status).toBe(401);
        });
    });

    describe('GET /grades/me', () => {
        it('returns grades for student', async () => {
            (prisma.grade.findMany as jest.Mock).mockResolvedValue([
                { id: 1, grade: 7 }
            ]);

            const token = sign({ userId: 5, role: 'student' });

            const res = await api
                .get('/grades/me')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it('returns 403 if role is not student', async () => {
            const token = sign({ userId: 2, role: 'teacher' });

            const res = await api
                .get('/grades/me')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(403);
        });
    });
});
