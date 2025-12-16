import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const passwordHash = await bcrypt.hash('password123', 10);

    // ---------- ROLES ----------
    const studentRole = await prisma.role.upsert({
        where: { role_name: 'student' },
        update: {},
        create: { role_name: 'student' }
    });

    const teacherRole = await prisma.role.upsert({
        where: { role_name: 'teacher' },
        update: {},
        create: { role_name: 'teacher' }
    });

    const adminRole = await prisma.role.upsert({
        where: { role_name: 'admin' },
        update: {},
        create: { role_name: 'admin' }
    });

    // ---------- USERS ----------
    const teacher1 = await prisma.user.upsert({
        where: { email: 'teacher1@test.com' },
        update: {},
        create: {
            name: 'Alice Teacher',
            email: 'teacher1@test.com',
            password: passwordHash,
            roleId: teacherRole.id
        }
    });

    const teacher2 = await prisma.user.upsert({
        where: { email: 'teacher2@test.com' },
        update: {},
        create: {
            name: 'Bob Teacher',
            email: 'teacher2@test.com',
            password: passwordHash,
            roleId: teacherRole.id
        }
    });

    const student1 = await prisma.user.upsert({
        where: { email: 'student1@test.com' },
        update: {},
        create: {
            name: 'Charlie Student',
            email: 'student1@test.com',
            password: passwordHash,
            roleId: studentRole.id
        }
    });

    const student2 = await prisma.user.upsert({
        where: { email: 'student2@test.com' },
        update: {},
        create: {
            name: 'Diana Student',
            email: 'student2@test.com',
            password: passwordHash,
            roleId: studentRole.id
        }
    });

    await prisma.user.upsert({
        where: { email: 'admin@test.com' },
        update: {},
        create: {
            name: 'Admin User',
            email: 'admin@test.com',
            password: passwordHash,
            roleId: adminRole.id
        }
    });

    // ---------- SUBJECTS (findFirst + create) ----------
    const math =
        (await prisma.subject.findFirst({
            where: {
                subject_name: 'Math',
                teacherId: teacher1.id
            }
        })) ??
        (await prisma.subject.create({
            data: {
                subject_name: 'Math',
                teacherId: teacher1.id
            }
        }));

    const physics =
        (await prisma.subject.findFirst({
            where: {
                subject_name: 'Physics',
                teacherId: teacher1.id
            }
        })) ??
        (await prisma.subject.create({
            data: {
                subject_name: 'Physics',
                teacherId: teacher1.id
            }
        }));

    const history =
        (await prisma.subject.findFirst({
            where: {
                subject_name: 'History',
                teacherId: teacher2.id
            }
        })) ??
        (await prisma.subject.create({
            data: {
                subject_name: 'History',
                teacherId: teacher2.id
            }
        }));

    // ---------- GRADES ----------
    await prisma.grade.createMany({
        data: [
            {
                studentId: student1.id,
                teacherId: teacher1.id,
                subjectId: math.id,
                grade: 8
            },
            {
                studentId: student1.id,
                teacherId: teacher1.id,
                subjectId: physics.id,
                grade: 9
            },
            {
                studentId: student2.id,
                teacherId: teacher2.id,
                subjectId: history.id,
                grade: 7
            }
        ],
        skipDuplicates: true
    });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
