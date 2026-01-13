import prisma from '../prisma';
import { register, login } from '../controllers/auth.controller';
import * as jwtService from '../services/jwt.service';
import * as passwordService from '../services/password.service';

jest.mock('../prisma', () => ({
    __esModule: true,
    default: require('./__mocks__/prisma').default
}));

jest.mock('../services/jwt.service');
jest.mock('../services/password.service');

describe('Auth Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('register', () => {
        it('registers student and returns token + user', async () => {
            (prisma.role.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                role_name: 'student'
            });

            (passwordService.hashPassword as jest.Mock).mockResolvedValue('hashed');
            (jwtService.signToken as jest.Mock).mockReturnValue('jwt-token');

            (prisma.user.create as jest.Mock).mockResolvedValue({
                id: 10,
                email: 'test@test.com',
                name: 'Test User',
                role: { role_name: 'student' }
            });

            const result = await register({
                email: 'test@test.com',
                name: 'Test User',
                password: 'password123'
            });

            expect(result.token).toBe('jwt-token');
            expect(result.user.role).toBe('student');
        });

        it('throws error if email already exists', async () => {
            (prisma.role.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                role_name: 'student'
            });

            (prisma.user.create as jest.Mock).mockRejectedValue({
                code: 'P2002'
            });

            await expect(
                register({
                    email: 'test@test.com',
                    name: 'Test User',
                    password: 'password123'
                })
            ).rejects.toThrow('Email already exists');
        });
    });

    describe('login', () => {
        it('logs in user and returns token', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'test@test.com',
                password: 'hashed',
                role: { role_name: 'student' }
            });

            (passwordService.comparePassword as jest.Mock).mockResolvedValue(true);
            (jwtService.signToken as jest.Mock).mockReturnValue('jwt-token');

            const result = await login({
                email: 'test@test.com',
                password: 'password123'
            });

            expect(result.token).toBe('jwt-token');
        });

        it('throws error for invalid credentials', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                login({
                    email: 'wrong@test.com',
                    password: 'password123'
                })
            ).rejects.toThrow('Invalid credentials');
        });
    });
});
