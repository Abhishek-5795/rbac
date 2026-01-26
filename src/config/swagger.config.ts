import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'RBAC API',
            version: '1.0.0',
            description: 'Role-Based Access Control API with JWT + MFA Authentication',
        },
        servers: [{ url: '/api' }],
        tags: [
            { name: 'Auth', description: 'Authentication endpoints (Login, MFA, Token refresh)' },
            { name: 'Users', description: 'User management endpoints' },
            { name: 'Roles', description: 'Role management endpoints' },
            { name: 'Permissions', description: 'Permission management endpoints' },
            { name: 'Assignments', description: 'Role/Permission assignment endpoints' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter your access token (without Bearer prefix)',
                },
            },
        },
    },
    apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
