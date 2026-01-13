import prisma from '../prisma';
import {
    createGrade,
    getMyGrades,
    getGradesByStudent
} from '../controllers/grades.controller';

jest.mock('../prisma', () => ({
    __esModule: true,
    default: require('./__mocks__/prisma').default
}));

describe('Grades Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createGrade', () => {
        it('creates grade when teacher owns the subject', async () => {
            (prisma.subject.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                teacherId: 10
            });

            (prisma.grade.create as jest.Mock).mockResolvedValue({
                id: 1,
                grade: 9,
                studentId: 5,
                subjectId: 1,
                teacherId: 10
            });

            const result = await createGrade({
                user: { userId: 10 },
                body: {
                    studentId: 5,
                    subjectId: 1,
                    grade: 9
                }
            });

            expect(result.grade).toBe(9);
            expect(prisma.grade.create).toHaveBeenCalledWith({
                data: {
                    studentId: 5,
                    subjectId: 1,
                    grade: 9,
                    teacherId: 10
                }
            });
        });

        it('throws error if subject not found', async () => {
            (prisma.subject.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                createGrade({
                    user: { userId: 10 },
                    body: {
                        studentId: 5,
                        subjectId: 1,
                        grade: 9
                    }
                })
            ).rejects.toThrow('Subject not found');
        });

        it('throws error if teacher does not own the subject', async () => {
            (prisma.subject.findUnique as jest.Mock).mockResolvedValue({
                id: 1,
                teacherId: 99
            });

            await expect(
                createGrade({
                    user: { userId: 10 },
                    body: {
                        studentId: 5,
                        subjectId: 1,
                        grade: 9
                    }
                })
            ).rejects.toThrow('Teacher cannot grade this subject');
        });
    });

    describe('getMyGrades', () => {
        it('returns grades of the current student', async () => {
            (prisma.grade.findMany as jest.Mock).mockResolvedValue([
                { grade: 8 },
                { grade: 9 }
            ]);

            const result = await getMyGrades(5);

            expect(result).toHaveLength(2);
            expect(prisma.grade.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { studentId: 5 }
                })
            );
        });
    });

    describe('getGradesByStudent', () => {
        it('returns grades by student id', async () => {
            (prisma.grade.findMany as jest.Mock).mockResolvedValue([
                { grade: 7 }
            ]);

            const result = await getGradesByStudent(3);

            expect(result).toHaveLength(1);
            expect(prisma.grade.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { studentId: 3 }
                })
            );
        });
    });
});
