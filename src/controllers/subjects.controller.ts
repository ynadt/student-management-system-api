import prisma from '../prisma';
import { createSubjectSchema } from '../validation/subjects.schema';

export const getSubjects = async () => {
    return prisma.subject.findMany({
        include: {
            teacher: {
                select: {
                    id: true,
                    name: true
                }
            }
        }
    });
};

export const createSubject = async (body: unknown) => {
    const data = createSubjectSchema.parse(body);

    const teacher = await prisma.user.findUnique({
        where: { id: data.teacherId },
        include: { role: true }
    });

    if (!teacher || teacher.role.role_name !== 'teacher') {
        const error = new Error('Invalid teacher');
        (error as any).statusCode = 400;
        throw error;
    }

    return prisma.subject.create({
        data: {
            subject_name: data.subject_name,
            teacherId: data.teacherId
        }
    });
};
