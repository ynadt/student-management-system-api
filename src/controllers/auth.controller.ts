import prisma from '../prisma';
import { comparePassword, hashPassword } from '../services/password.service';
import { signToken } from '../services/jwt.service';
import {
    registerSchema,
    loginSchema
} from '../validation/auth.schema';

type AuthResponse = {
    token: string;
    user: {
        id: number;
        email: string;
        name: string;
        role: string;
    };
};

export const register = async (body: unknown): Promise<AuthResponse> => {
    const data = registerSchema.parse(body);

    const role = await prisma.role.findUnique({
        where: { role_name: 'student' }
    });

    if (!role) {
        const error = new Error('Student role not found');
        (error as any).statusCode = 500;
        throw error;
    }

    try {
        const user = await prisma.user.create({
            data: {
                email: data.email,
                name: data.name,
                password: await hashPassword(data.password),
                roleId: role.id
            },
            include: { role: true }
        });

        const token = signToken({
            userId: user.id,
            role: user.role.role_name
        });

        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role.role_name
            }
        };
    } catch (e: any) {
        if (e.code === 'P2002') {
            const error = new Error('Email already exists');
            (error as any).statusCode = 400;
            throw error;
        }
        throw e;
    }
};

export const login = async (body: unknown): Promise<AuthResponse> => {
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
        where: { email },
        include: { role: true }
    });

    if (!user) {
        const error = new Error('Invalid credentials');
        (error as any).statusCode = 401;
        throw error;
    }

    const valid = await comparePassword(password, user.password);
    if (!valid) {
        const error = new Error('Invalid credentials');
        (error as any).statusCode = 401;
        throw error;
    }

    const token = signToken({
        userId: user.id,
        role: user.role.role_name
    });

    return {
        token,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role.role_name
        }
    };
};

export const me = async (userId: number) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { role: true }
    });

    if (!user) {
        const error = new Error('User not found');
        (error as any).statusCode = 404;
        throw error;
    }

    return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role.role_name,
        createdAt: user.createdAt
    };
};
