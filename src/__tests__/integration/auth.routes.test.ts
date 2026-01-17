import { api } from './setup';
import prisma from '../../prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

jest.mock('../../prisma', () => ({
    __esModule: true,
    default: require('../__mocks__/prisma').default
}));

describe('Auth routes (integration)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // POST /auth/register

    describe('POST /auth/register', () => {
        it('registers new student', async () => {
            (prisma.role.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                role_name: 'student'
            });

            (prisma.user.create as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'student@test.com',
                name: 'Student',
                role: { role_name: 'student' }
            });

            const res = await api.post('/auth/register').send({
                email: 'student@test.com',
                password: 'password123',
                name: 'Student'
            });

            expect(res.status).toBe(201);
            expect(res.body.token).toBeDefined();
            expect(res.body.user.role).toBe('student');
        });

        it('returns 400 on invalid body', async () => {
            const res = await api.post('/auth/register').send({
                email: 'not-an-email'
            });

            expect(res.status).toBe(400);
        });

        it('returns 500 if student role not found', async () => {
            (prisma.role.findUnique as jest.Mock).mockResolvedValue(null);

            const res = await api.post('/auth/register').send({
                email: 'student@test.com',
                password: 'password123',
                name: 'Student'
            });

            expect(res.status).toBe(500);
        });
    });


    // POST /auth/login

    describe('POST /auth/login', () => {
        it('logs in existing user', async () => {
            const hashedPassword = await bcrypt.hash('password123', 10);

            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'student@test.com',
                password: hashedPassword,
                role: { role_name: 'student' }
            });

            const res = await api.post('/auth/login').send({
                email: 'student@test.com',
                password: 'password123'
            });

            expect(res.status).toBe(200);
            expect(res.body.token).toBeDefined();
            expect(res.body.user.email).toBe('student@test.com');
        });

        it('returns 401 for wrong password', async () => {
            const hashedPassword = await bcrypt.hash('password123', 10);

            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'student@test.com',
                password: hashedPassword,
                role: { role_name: 'student' }
            });

            const res = await api.post('/auth/login').send({
                email: 'student@test.com',
                password: 'wrong-password'
            });

            expect(res.status).toBe(401);
        });

        it('returns 401 if user not found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            const res = await api.post('/auth/login').send({
                email: 'student@test.com',
                password: 'password123'
            });

            expect(res.status).toBe(401);
        });

        it('returns 400 on invalid body', async () => {
            const res = await api.post('/auth/login').send({
                email: 'invalid'
            });

            expect(res.status).toBe(400);
        });
    });

    // GET /auth/me

    describe('GET /auth/me', () => {
        it('returns current user', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'student@test.com',
                name: 'Student',
                role: { role_name: 'student' },
                createdAt: new Date()
            });

            const token = jwt.sign(
                { userId: 1, role: 'student' },
                process.env.JWT_SECRET!,
                { expiresIn: '1h' }
            );

            const res = await api
                .get('/auth/me')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.email).toBe('student@test.com');
            expect(res.body.role).toBe('student');
        });

        it('returns 401 if token is missing', async () => {
            const res = await api.get('/auth/me');
            expect(res.status).toBe(401);
        });

        it('returns 401 if token is invalid', async () => {
            const res = await api
                .get('/auth/me')
                .set('Authorization', 'Bearer invalid-token');

            expect(res.status).toBe(401);
        });
    });
});
