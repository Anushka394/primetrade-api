const router = require('express').Router();
const { param } = require('express-validator');
const { getAllUsers, deleteUser } = require('../../controllers/adminController');
const { authenticate, authorize } = require('../../middleware/auth');
const validate = require('../../middleware/validate');

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only endpoints
 */

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all users (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: List of all users }
 *       403: { description: Forbidden }
 */
router.get('/users', getAllUsers);

/**
 * @swagger
 * /api/v1/admin/users/{id}:
 *   delete:
 *     summary: Delete a user (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: User deleted }
 *       404: { description: User not found }
 */
router.delete(
  '/users/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid user ID')],
  validate,
  deleteUser
);

module.exports = router;
