import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/requireRole.middleware';
import {
    createGrade,
    getMyGrades,
    getGradesByStudent
} from '../controllers/grades.controller';
import { idParamSchema } from '../validation/common.schema';

const router = Router();

/**
 * @swagger
 * /grades:
 *   post:
 *     summary: Create grade for student
 *     tags: [Grades]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [studentId, subjectId, grade]
 *             properties:
 *               studentId:
 *                 type: integer
 *                 example: 5
 *               subjectId:
 *                 type: integer
 *                 example: 2
 *               grade:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10
 *                 example: 8
 *     responses:
 *       201:
 *         description: Grade created
 *       403:
 *         description: Teacher cannot grade this subject
 *       404:
 *         description: Subject not found
 */

router.post(
    '/',
    authMiddleware,
    requireRole(['teacher']),
    asyncHandler(async (req, res) => {
        res.status(201).json(await createGrade(req));
    })
);

/**
 * @swagger
 * /grades/me:
 *   get:
 *     summary: Get grades of current student
 *     tags: [Grades]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of grades
 */
router.get(
    '/me',
    authMiddleware,
    requireRole(['student']),
    asyncHandler(async (req, res) => {
        res.json(await getMyGrades(req.user!.userId));
    })
);

/**
 * @swagger
 * /grades/student/{id}:
 *   get:
 *     summary: Get grades of specific student
 *     tags: [Grades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of grades
 *       400:
 *         description: Invalid student id
 */

router.get(
    '/student/:id',
    authMiddleware,
    requireRole(['teacher', 'admin']),
    asyncHandler(async (req, res) => {
        const { id } = idParamSchema.parse(req.params);
        res.json(await getGradesByStudent(Number(id)));
    })
);

export default router;
