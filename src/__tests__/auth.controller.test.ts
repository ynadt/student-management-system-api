import prisma from '../prisma';
import { register, login, me } from '../controllers/auth.controller';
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

            expect(result).toEqual({
                token: 'jwt-token',
                user: {
                    id: 10,
                    email: 'test@test.com',
                    name: 'Test User',
                    role: 'student'
                }
            });
        });

        it('throws error if student role not found', async () => {
            (prisma.role.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                register({
                    email: 'test@test.com',
                    name: 'Test User',
                    password: 'password123'
                })
            ).rejects.toThrow('Student role not found');
        });

        it('throws error if email already exists (P2002)', async () => {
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

        it('rethrows unknown database error', async () => {
            (prisma.role.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                role_name: 'student'
            });

            (prisma.user.create as jest.Mock).mockRejectedValue(
                new Error('DB failure')
            );

            await expect(
                register({
                    email: 'test@test.com',
                    name: 'Test User',
                    password: 'password123'
                })
            ).rejects.toThrow('DB failure');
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

            expect(result).toEqual({
                token: 'jwt-token',
                user: {
                    id: 1,
                    email: 'test@test.com',
                    name: undefined,
                    role: 'student'
                }
            });
        });

        it('throws error if user not found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                login({
                    email: 'wrong@test.com',
                    password: 'password123'
                })
            ).rejects.toThrow('Invalid credentials');
        });

        it('throws error if password is invalid', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'test@test.com',
                password: 'hashed',
                role: { role_name: 'student' }
            });

            (passwordService.comparePassword as jest.Mock).mockResolvedValue(false);

            await expect(
                login({
                    email: 'test@test.com',
                    password: 'wrong-password'
                })
            ).rejects.toThrow('Invalid credentials');
        });
    });


    describe('me', () => {
        it('returns current user info', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'test@test.com',
                name: 'Test User',
                role: { role_name: 'student' },
                createdAt: new Date('2024-01-01')
            });

            const result = await me(1);

            expect(result).toEqual({
                id: 1,
                email: 'test@test.com',
                name: 'Test User',
                role: 'student',
                createdAt: new Date('2024-01-01')
            });
        });

        it('throws error if user not found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(me(999)).rejects.toThrow('User not found');
        });
    });
});
