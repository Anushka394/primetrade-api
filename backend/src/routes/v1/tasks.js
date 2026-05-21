const router = require('express').Router();
const { body, param } = require('express-validator');
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../../controllers/taskController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');

// All task routes require authentication
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task CRUD (users see own tasks, admins see all)
 */

const taskBodyValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('status').optional().isIn(['pending', 'in_progress', 'done']).withMessage('Invalid status'),
];

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: Get tasks (own for users, all for admins)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: List of tasks }
 */
router.get('/', getTasks);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get a single task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Task data }
 *       404: { description: Not found }
 */
router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid task ID')],
  validate,
  getTask
);

/**
 * @swagger
 * /api/v1/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:       { type: string }
 *               description: { type: string }
 *               status:      { type: string, enum: [pending, in_progress, done] }
 *     responses:
 *       201: { description: Task created }
 */
router.post('/', taskBodyValidation, validate, createTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:       { type: string }
 *               description: { type: string }
 *               status:      { type: string, enum: [pending, in_progress, done] }
 *     responses:
 *       200: { description: Task updated }
 */
router.put(
  '/:id',
  [
    param('id').isInt({ min: 1 }),
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('status').optional().isIn(['pending', 'in_progress', 'done']),
  ],
  validate,
  updateTask
);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Task deleted }
 */
router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid task ID')],
  validate,
  deleteTask
);

module.exports = router;
