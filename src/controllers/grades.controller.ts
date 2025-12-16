import prisma from '../prisma';
import { createGradeSchema } from '../validation/grades.schema';

export const createGrade = async (req: any) => {
    const data = createGradeSchema.parse(req.body);
    const teacherId = req.user.userId;

    const subject = await prisma.subject.findUnique({
        where: { id: data.subjectId }
    });

    if (!subject) {
        const error = new Error('Subject not found');
        (error as any).statusCode = 404;
        throw error;
    }

    if (subject.teacherId !== teacherId) {
        const error = new Error('Teacher cannot grade this subject');
        (error as any).statusCode = 403;
        throw error;
    }

    return prisma.grade.create({
        data: {
            studentId: data.studentId,
            subjectId: data.subjectId,
            grade: data.grade,
            teacherId
        }
    });
};

export const getMyGrades = async (userId: number) => {
    return prisma.grade.findMany({
        where: { studentId: userId },
        include: {
            subject: true,
            teacher: {
                select: {
                    id: true,
                    name: true
                }
            }
        }
    });
};

export const getGradesByStudent = async (studentId: number) => {
    return prisma.grade.findMany({
        where: { studentId },
        include: {
            subject: true,
            teacher: {
                select: {
                    id: true,
                    name: true
                }
            }
        }
    });
};
