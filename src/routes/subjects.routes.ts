import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/requireRole.middleware';
import {
    getSubjects,
    createSubject
} from '../controllers/subjects.controller';

const router = Router();

/**
 * @swagger
 * /subjects:
 *   get:
 *     summary: Get all subjects
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of subjects
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   subject_name:
 *                     type: string
 *                   teacher:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 */

router.get(
    '/',
    authMiddleware,
    asyncHandler(async (_req, res) => {
        res.json(await getSubjects());
    })
);

/**
 * @swagger
 * /subjects:
 *   post:
 *     summary: Create new subject
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subject_name, teacherId]
 *             properties:
 *               subject_name:
 *                 type: string
 *                 example: Mathematics
 *               teacherId:
 *                 type: integer
 *                 example: 3
 *     responses:
 *       201:
 *         description: Subject created
 *       400:
 *         description: Invalid teacher
 */

router.post(
    '/',
    authMiddleware,
    requireRole(['admin']),
    asyncHandler(async (req, res) => {
        res.status(201).json(await createSubject(req.body));
    })
);

export default router;
