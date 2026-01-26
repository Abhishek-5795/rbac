import { Router } from 'express';
import { AssignmentController } from '../controllers/assignment.controller';
import { authMiddleware } from '../middleware/auth.middleware';

export const assignmentRouter = Router();

assignmentRouter.use(authMiddleware);

/**
 * @swagger
 * /assignments/roles:
 *   get:
 *     summary: Get all roles for dropdown
 *     description: Requires role:view permission or superadmin
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles
 *       403:
 *         description: Access denied
 */
assignmentRouter.get('/roles', AssignmentController.getRolesDropdown);

/**
 * @swagger
 * /assignments/permissions:
 *   get:
 *     summary: Get all permissions for dropdown
 *     description: Requires permission:view permission or superadmin
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of permissions
 *       403:
 *         description: Access denied
 */
assignmentRouter.get('/permissions', AssignmentController.getPermissionsDropdown);

/**
 * @swagger
 * /assignments/users/{userId}/roles:
 *   get:
 *     summary: Get user's roles
 *     description: Requires user:view or role:view permission or superadmin
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: User UUID
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 123e4567-e89b-12d3-a456-426614174000
 *     responses:
 *       200:
 *         description: User's roles
 *       403:
 *         description: Access denied
 */
assignmentRouter.get('/users/:userId/roles', AssignmentController.getUserRoles);

/**
 * @swagger
 * /assignments/users/{userId}/roles:
 *   post:
 *     summary: Grant role to user
 *     description: Requires role:grant permission or superadmin. Only superadmin can grant superadmin role.
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: User UUID
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 123e4567-e89b-12d3-a456-426614174000
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roleId
 *             properties:
 *               roleId:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Role granted
 *       403:
 *         description: Access denied
 */
assignmentRouter.post('/users/:userId/roles', AssignmentController.grantRoleToUser);

/**
 * @swagger
 * /assignments/users/{userId}/roles/{roleId}:
 *   delete:
 *     summary: Revoke role from user
 *     description: Requires role:revoke permission or superadmin. Only superadmin can revoke superadmin role.
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: User UUID
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 123e4567-e89b-12d3-a456-426614174000
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: Role ID
 *         schema:
 *           type: integer
 *         example: 2
 *     responses:
 *       204:
 *         description: Role revoked
 *       403:
 *         description: Access denied
 */
assignmentRouter.delete('/users/:userId/roles/:roleId', AssignmentController.revokeRoleFromUser);

/**
 * @swagger
 * /assignments/roles/{roleId}/permissions:
 *   get:
 *     summary: Get role's permissions
 *     description: Requires role:view or permission:view permission or superadmin
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: Role ID
 *         schema:
 *           type: integer
 *         example: 2
 *     responses:
 *       200:
 *         description: Role's permissions
 *       403:
 *         description: Access denied
 */
assignmentRouter.get('/roles/:roleId/permissions', AssignmentController.getRolePermissions);

/**
 * @swagger
 * /assignments/roles/{roleId}/permissions:
 *   post:
 *     summary: Grant permission to role
 *     description: Requires permission:assign permission or superadmin
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: Role ID
 *         schema:
 *           type: integer
 *         example: 2
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - permissionId
 *             properties:
 *               permissionId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Permission granted
 *       403:
 *         description: Access denied
 */
assignmentRouter.post('/roles/:roleId/permissions', AssignmentController.grantPermissionToRole);

/**
 * @swagger
 * /assignments/roles/{roleId}/permissions:
 *   delete:
 *     summary: Revoke permission from role
 *     description: Requires permission:remove permission or superadmin
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: Role ID
 *         schema:
 *           type: integer
 *         example: 2
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - permissionId
 *             properties:
 *               permissionId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       204:
 *         description: Permission revoked
 *       403:
 *         description: Access denied
 */
assignmentRouter.delete('/roles/:roleId/permissions', AssignmentController.revokePermissionFromRole);

/**
 * @swagger
 * /assignments/permissions/{permissionId}/users:
 *   get:
 *     summary: Get all users having a specific permission
 *     description: Requires user:view or permission:view permission or superadmin
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: permissionId
 *         required: true
 *         description: Permission ID
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: List of users with this permission
 *       403:
 *         description: Access denied
 */
assignmentRouter.get('/permissions/:permissionId/users', AssignmentController.getUsersByPermission);
