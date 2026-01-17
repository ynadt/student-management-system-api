import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  clearMocks: true,
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js'],

  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],

  collectCoverageFrom: [
    'src/**/*.ts',

    // entry
    '!src/index.ts',
    '!src/app.ts',

    // routing & docs
    '!src/routes/**',
    '!src/swagger/**',
    '!src/types/**',

    // external integrations
    '!src/logger/**',
    '!src/prisma.ts',
    '!src/supabase.ts',

    // infra helpers
    '!src/middleware/asyncHandler.middleware.ts',
    '!src/middleware/requestLogger.middleware.ts',

    // external wrappers
    '!src/services/jwt.service.ts',
    '!src/services/password.service.ts',

    // trivial schemas
    '!src/validation/common.schema.ts',

    '!src/__tests__/integration/setup.ts',
  ],

};

export default config;
