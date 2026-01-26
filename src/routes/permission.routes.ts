import { Router } from 'express';
import { PermissionController } from '../controllers/permission.controller';
import { authMiddleware } from '../middleware/auth.middleware';

export const permissionRouter = Router();

permissionRouter.use(authMiddleware);

/**
 * @swagger
 * /permissions:
 *   get:
 *     summary: Get all permissions
 *     description: Requires permission:view permission or superadmin
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of permissions
 *       403:
 *         description: Access denied
 */
permissionRouter.get('/', PermissionController.getAll);

/**
 * @swagger
 * /permissions/{id}:
 *   get:
 *     summary: Get permission by ID
 *     description: Requires permission:view permission or superadmin
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Permission ID
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Permission found
 *       403:
 *         description: Access denied
 *       404:
 *         description: Permission not found
 */
permissionRouter.get('/:id', PermissionController.getById);

/**
 * @swagger
 * /permissions:
 *   post:
 *     summary: Create permission
 *     description: Requires permission:create permission or superadmin
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resource
 *               - action
 *             properties:
 *               resource:
 *                 type: string
 *                 example: user
 *               action:
 *                 type: string
 *                 example: create
 *     responses:
 *       201:
 *         description: Permission created
 *       403:
 *         description: Access denied
 */
permissionRouter.post('/', PermissionController.create);

/**
 * @swagger
 * /permissions/{id}:
 *   put:
 *     summary: Update permission
 *     description: Requires permission:update permission or superadmin
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Permission ID
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               resource:
 *                 type: string
 *               action:
 *                 type: string
 *     responses:
 *       200:
 *         description: Permission updated
 *       403:
 *         description: Access denied
 */
permissionRouter.put('/:id', PermissionController.update);

/**
 * @swagger
 * /permissions/{id}:
 *   delete:
 *     summary: Delete permission
 *     description: Requires permission:delete permission or superadmin
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Permission ID
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       204:
 *         description: Permission deleted
 *       403:
 *         description: Access denied
 */
permissionRouter.delete('/:id', PermissionController.delete);
