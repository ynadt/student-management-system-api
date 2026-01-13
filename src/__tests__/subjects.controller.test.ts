import prisma from '../prisma';
import {
    getSubjects,
    createSubject
} from '../controllers/subjects.controller';

jest.mock('../prisma', () => ({
    __esModule: true,
    default: require('./__mocks__/prisma').default
}));

describe('Subjects Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getSubjects', () => {
        it('returns list of subjects with teachers', async () => {
            (prisma.subject.findMany as jest.Mock).mockResolvedValue([
                {
                    id: 1,
                    subject_name: 'Math',
                    teacher: { id: 10, name: 'Alice' }
                },
                {
                    id: 2,
                    subject_name: 'Physics',
                    teacher: { id: 11, name: 'Bob' }
                }
            ]);

            const result = await getSubjects();

            expect(result).toHaveLength(2);
            expect(prisma.subject.findMany).toHaveBeenCalledWith({
                include: {
                    teacher: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            });
        });
    });

    describe('createSubject', () => {
        it('creates subject when teacher is valid', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 10,
                role: { role_name: 'teacher' }
            });

            (prisma.subject.create as jest.Mock).mockResolvedValue({
                id: 1,
                subject_name: 'Math',
                teacherId: 10
            });

            const result = await createSubject({
                subject_name: 'Math',
                teacherId: 10
            });

            expect(result.subject_name).toBe('Math');
            expect(prisma.subject.create).toHaveBeenCalledWith({
                data: {
                    subject_name: 'Math',
                    teacherId: 10
                }
            });
        });

        it('throws error if teacher does not exist', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                createSubject({
                    subject_name: 'Math',
                    teacherId: 99
                })
            ).rejects.toThrow('Invalid teacher');
        });

        it('throws error if user is not a teacher', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                id: 5,
                role: { role_name: 'student' }
            });

            await expect(
                createSubject({
                    subject_name: 'Math',
                    teacherId: 5
                })
            ).rejects.toThrow('Invalid teacher');
        });
    });
});
