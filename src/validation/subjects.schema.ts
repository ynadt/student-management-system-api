import { z } from 'zod';

export const createSubjectSchema = z.object({
    subject_name: z.string().min(2),
    teacherId: z.number().int().positive()
});
