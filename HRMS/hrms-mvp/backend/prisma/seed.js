// backend/prisma/seed.js

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // Create a default department if none exist
  const count = await prisma.department.count();
  if (count === 0) {
    await prisma.department.createMany({
      data: [{ name: "Admin" }, { name: "HR" }, { name: "Operations" }, { name: "IT" }]
    });
    console.log("✅ Seeded departments");
  } else {
    console.log("ℹ️ Departments already exist, skipping seed");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
