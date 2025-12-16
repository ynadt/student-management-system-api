import { z } from 'zod';

export const createGradeSchema = z.object({
    studentId: z.number().int().positive(),
    subjectId: z.number().int().positive(),
    grade: z.number().min(1).max(10)
});
