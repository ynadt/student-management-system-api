const prismaMock = {
    role: {
        findUnique: jest.fn()
    },
    user: {
        findUnique: jest.fn(),
        create: jest.fn()
    },
    subject: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn()
    },
    grade: {
        create: jest.fn(),
        findMany: jest.fn()
    }
};

export default prismaMock;
