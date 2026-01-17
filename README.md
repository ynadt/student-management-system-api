# Student Management System API

Backend API for managing students, teachers, subjects, and grades with role-based access control.

The project is implemented using Node.js, TypeScript, Express, Prisma ORM, and PostgreSQL (Supabase), with JWT authentication and full input validation.

## 🚀 Tech Stack

```text
Node.js + TypeScript
Express
Prisma ORM
PostgreSQL (Supabase)
JWT (jsonwebtoken)
bcrypt
Zod — data validation
Swagger (OpenAPI) — API documentation
```

## 🏗️ Architecture Overview

The project follows a layered architecture:

```text
src/
├── controllers/     # Business logic
├── routes/          # HTTP routes
├── middleware/      # Auth, RBAC, async handler
├── validation/      # Zod schemas
├── prisma/          # Prisma client
└── swagger/         # Swagger documentation
```

### Key architectural principles:
```text
- Separation of concerns
- Stateless authentication (JWT)
- Centralized input validation
- Role-based access control (RBAC)
- Clean error handling via middleware
```

## 🔐 Authentication & Authorization

### Authentication
```text
- Implemented using JWT
- Tokens are issued on:
  • POST /auth/register
  • POST /auth/login
```

### Authorization (RBAC)
```text
- Roles are stored in the database and embedded into JWT payload:
  • student
  • teacher
  • admin
- Access control is enforced via requireRole middleware
```

## 👤 User Roles & Permissions

### Student
```text
- Can view their own grades
- Cannot create grades or subjects
```

### Teacher
```text
- Can create grades only for their own subjects
- Can view grades of specific students
```

### Admin
```text
- Can create subjects
- Assigns subjects to teachers
- Does not create users via public endpoints
```

```text
Public registration always creates a student account.
Administrative role management can be extended via separate admin endpoints if needed.
```

## 📚 API Endpoints

### Auth
| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/auth/register` | Register new student | Public |
| POST | `/auth/login` | Login | Public |
| GET | `/auth/me` | Get current user | Authenticated |

### Grades
| Method | Endpoint | Description | Role |
|--------|----------|-------------|-------|
| POST | `/grades` | Create grade | Teacher |
| GET | `/grades/me` | Get own grades | Student |
| GET | `/grades/student/:id` | Get grades of student | Teacher, Admin |

### Subjects
| Method | Endpoint | Description | Role |
|--------|----------|-------------|-------|
| GET | `/subjects` | Get all subjects | Authenticated |
| POST | `/subjects` | Create subject | Admin |

## ✅ Data Validation

All user-controlled input is validated using Zod:

| Input Source | Validation |
|-------------|------------|
| req.body | ✅ |
| req.params | ✅ |
| req.query | ✅ (where applicable) |

**Not validated (by design):**
```text
- JWT payload (req.user) — trusted after verification
- Headers (except Authorization)
```

Validation errors return HTTP 400 Bad Request with details.

## ❗ Error Handling

Centralized error handling ensures correct HTTP status codes:

| Scenario | Status |
|----------|--------|
| Validation error | 400 |
| Unauthorized | 401 |
| Forbidden | 403 |
| Not found | 404 |
| Internal error | 500 |

## 📄 Swagger Documentation

Swagger UI is available at:
```text
GET /docs
```

**Features:**
```text
- Full OpenAPI documentation
- JWT authorization via Authorize button
- Accurate request/response schemas
- Role-based endpoint visibility
```

## 🧪 Database & Seeding

The database schema is managed via Prisma migrations.

**Seed script creates:**
```text
- Roles (student, teacher, admin)
- Test users
- Subjects
- Grades
```

Passwords in seed data are hashed using bcrypt.

## ▶️ Running the Project

### Install dependencies
```bash
npm install
```

### Run migrations
```bash
npx prisma migrate dev
```

### Seed database
```bash
npx prisma db seed
```

### Start server
```bash
npm run dev
```

## 📁 Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://..."
DIRECT_URL=
JWT_SECRET="your-super-secret-jwt-key"

PORT=5000

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
NODE_ENV="development"
```

# Logging
The project uses Winston as a centralized logging solution.

## Logging Features
- Multiple log levels (debug, info, warn, error)
- Environment-based logging configuration
- Structured logs with metadata
- Request-level logging

## Environment-Based Behavior
Logging behavior depends on the `NODE_ENV` variable:

### Development mode (`NODE_ENV=development`)
- Logs are printed to the console
- Colorized, human-readable format
- Suitable for local development and debugging

### Production mode (`NODE_ENV=production`)
- Logs are written into files
- Logs directory is created automatically
- Separate log files by severity

## Log Files (Production)
| Файл | Описание |
|------|----------|
| `logs/combined.log` | All logs (info, warn, error, etc.) |
| `logs/error.log` | Error-level logs only |


## Logged Events (Core Functionality)
The following application events are logged:
- Incoming HTTP requests (method, URL, status, duration)
- Authentication and authorization errors
- Validation errors (Zod)
- Unhandled application errors

### Request logging includes:
- Unique request ID
- HTTP method and URL
- Response status code
- Request duration (ms)

# 📊 Monitoring & Metrics
The project integrates **Express Status Monitor** for lightweight system monitoring.

## Features
- CPU usage
- Memory usage (RAM)
- Event loop statistics
- HTTP request statistics

## Access Monitoring Dashboard
Monitoring dashboard is available at: GET /status

The dashboard provides a real-time visual overview of server activity and resource usage.

# 🧪 Testing
The project includes unit tests for core functionality using Jest.

## Covered Areas
- Controllers (auth, grades, subjects)
- Authorization middleware
- Error handling middleware
- Role-based access control logic

## Test Structure
| Файл теста |
|------------|
| `auth.controller.test.ts` | 
| `grades.controller.test.ts` |
| `subjects.controller.test.ts` |
| `auth.middleware.test.ts` |
| `requireRole.middleware.test.ts` |
| `errorHandler.middleware.test.ts` |


## Test Strategy
- Unit tests focus on business logic
- Prisma client is mocked
- External services are isolated

## Code Coverage
Test coverage is measured using:
```bash
npm test -- --coverage
```
**Current coverage includes:**

- **Controllers** - Unit tests for all API controllers
- **Middleware** - Tests for authentication, authorization, and error handling middleware
- **Validation schemas** - Tests for Zod validation schemas

## 🔗 Integration Tests

The project includes full integration tests covering the complete HTTP request lifecycle.

### Covered Scenarios
- Authentication flow (register, login, me)
- Role-based access control (RBAC)
- Protected routes behavior
- Positive and negative cases for each endpoint
- Validation errors and authorization failures

### Integration Test Features
- Requests executed via Supertest
- Express application tested as a whole
- Prisma client fully mocked
- JWT tokens generated dynamically during tests
- Real middleware execution (auth, RBAC, validation)

### Tested Routes
- `/auth/*`
- `/grades/*`
- `/subjects/*`

Integration tests validate:
- HTTP status codes
- Authorization rules
- Correct middleware chaining
- Error handling behavior

