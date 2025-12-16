import 'express';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        role: 'student' | 'teacher' | 'admin';
      };
    }
  }
}

export {};
