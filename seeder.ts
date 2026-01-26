import bcrypt from "bcryptjs";
import { prisma } from "./src/lib/prisma.lib";

async function main() {
    console.log('🌱 Starting Database Seeding...')    

    const definedPermission = [
        { resource: 'user', action: 'create'},
        { resource: 'user', action: 'view'},
        { resource: 'user', action: 'update'},
        { resource: 'user', action: 'delete'},  

        { resource: 'role', action: 'create'},
        { resource: 'role', action: 'view'},
        { resource: 'role', action: 'update'},
        { resource: 'role', action: 'delete'},
        { resource: 'role', action: 'grant'},
        { resource: 'role', action: 'revoke'},

        { resource: 'permission', action: 'create'},
        { resource: 'permission', action: 'view'},
        { resource: 'permission', action: 'update'},
        { resource: 'permission', action: 'delete'},
        { resource: 'permission', action: 'assign'},
        { resource: 'permission', action: 'remove'},

    ]

    await prisma.permission.createMany({
        data: definedPermission,
        skipDuplicates: true,
    })

    console.log('✅ Permissions Seeded')

    const superAdminRole = await prisma.role.upsert({
        where: { name: 'super-admin' },
        update: { priority: 100 },
        create: { 
            name: 'super-admin',
            description: 'Super Admin Role with all permissions', 
            priority: 100 
        }
    })

    console.log('✅ Super Admin Role Seeded')

    // Admin details
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@gmail.com'
    const plainPassword = process.env.ADMIN_PASSWORD || 'Secret123!' 
    const hashedPassword = await bcrypt.hash(plainPassword, 10)

    const adminUser = await prisma.user.upsert({
        where: { email: adminEmail },
        update: { 
            password: hashedPassword
        },
        create: {
            email: adminEmail,
            password: hashedPassword
        }
    })

    console.log('✅ Admin User Seeded')

    // Assign Super Admin Role to Admin User

    await prisma.userRole.upsert({
        where: {
            userId_roleId: {
                userId: adminUser.id,
                roleId: superAdminRole.id,
            },
        },
        update: {},
        create: {
            userId: adminUser.id,
            roleId: superAdminRole.id,
            assignedBy: 'seeder-script',
        },
    })
    console.log('✅ Super Admin Role assigned to Admin User')

    console.log('🚀 Database Seeding Completed.')
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    }); 