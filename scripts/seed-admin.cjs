const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@robin.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";

  console.log(`Checking for existing platform admin with email: ${adminEmail}`);

  const existingAdmin = await prisma.user.findFirst({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log("Platform admin already exists.");
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const user = await prisma.user.create({
    data: {
      email: adminEmail,
      passwordHash,
      firstName: "Platform",
      lastName: "Administrator",
      role: "platform_admin",
    },
  });

  await prisma.platformAdmin.create({
    data: {
      userId: user.id,
    },
  });

  console.log("✅ Platform Admin created successfully!");
  console.log(`Email: ${adminEmail}`);
  console.log(`Password: ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
