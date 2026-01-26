import { Router } from 'express';
import { RoleController } from '../controllers/role.controller';
import { authMiddleware } from '../middleware/auth.middleware';

export const roleRouter = Router();

roleRouter.use(authMiddleware);

/**
 * @swagger
 * /roles:
 *   get:
 *     summary: Get all roles
 *     description: Requires role:view permission or superadmin
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles
 *       403:
 *         description: Access denied
 */
roleRouter.get('/', RoleController.getAll);

/**
 * @swagger
 * /roles/{id}:
 *   get:
 *     summary: Get role by ID
 *     description: Requires own role, role:view permission, or superadmin
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Role ID
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Role found
 *       403:
 *         description: Access denied
 *       404:
 *         description: Role not found
 */
roleRouter.get('/:id', RoleController.getById);

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Create role
 *     description: Requires role:create permission or superadmin
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: moderator
 *               description:
 *                 type: string
 *                 example: Moderator role with limited permissions
 *     responses:
 *       201:
 *         description: Role created
 *       403:
 *         description: Access denied
 */
roleRouter.post('/', RoleController.create);

/**
 * @swagger
 * /roles/{id}:
 *   put:
 *     summary: Update role
 *     description: Requires role:update permission or superadmin
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Role ID
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Role updated
 *       403:
 *         description: Access denied
 */
roleRouter.put('/:id', RoleController.update);

/**
 * @swagger
 * /roles/{id}:
 *   delete:
 *     summary: Delete role
 *     description: Requires role:delete permission or superadmin
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Role ID
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       204:
 *         description: Role deleted
 *       403:
 *         description: Access denied
 */
roleRouter.delete('/:id', RoleController.delete);
