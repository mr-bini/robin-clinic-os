import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ROLES } from "../src/lib/rbac";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.withBypassRls(async (tx) => {
    // 1. Create Platform Admin
    const platformAdminEmail = "admin@robinclinic.com";
    let platformAdmin = await tx.user.findFirst({ where: { email: platformAdminEmail } });
    
    if (!platformAdmin) {
      platformAdmin = await tx.user.create({
        data: {
          firstName: "Robin",
          lastName: "Admin",
          email: platformAdminEmail,
          passwordHash: await bcrypt.hash("Robin123!", 10),
          role: ROLES.PLATFORM_ADMIN,
        }
      });
      console.log(`Created Platform Admin: ${platformAdmin.email}`);
    } else {
      console.log(`Platform Admin already exists: ${platformAdmin.email}`);
    }

    // 2. Create Demo Clinic Tenant
    const demoSubdomain = "demo";
    let demoTenant = await tx.tenant.findUnique({ where: { subdomain: demoSubdomain } });

    if (!demoTenant) {
      demoTenant = await tx.tenant.create({
        data: {
          name: "Demo Clinic",
          subdomain: demoSubdomain,
        }
      });
      console.log(`Created Demo Clinic: ${demoTenant.subdomain}`);
    } else {
      console.log(`Demo Clinic already exists: ${demoTenant.subdomain}`);
    }

    // 3. Create Clinic Admin
    const clinicAdminEmail = "admin@demo.com";
    let clinicAdmin = await tx.user.findFirst({ where: { email: clinicAdminEmail, tenantId: demoTenant.id } });

    if (!clinicAdmin) {
      clinicAdmin = await tx.user.create({
        data: {
          tenantId: demoTenant.id,
          firstName: "Demo",
          lastName: "Admin",
          email: clinicAdminEmail,
          passwordHash: await bcrypt.hash("Demo123!", 10),
          role: ROLES.CLINIC_ADMIN,
        }
      });
      console.log(`Created Clinic Admin: ${clinicAdmin.email}`);
    } else {
      console.log(`Clinic Admin already exists: ${clinicAdmin.email}`);
    }
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
