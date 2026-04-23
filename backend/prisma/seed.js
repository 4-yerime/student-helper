const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({ where: { username: "admin" } });
  if (existing) {
    console.log("Admin zaten mevcut");
    return;
  }

  const hashed = await bcrypt.hash("admin123", 10);
  await prisma.user.create({
    data: { username: "admin", password: hashed, role: "admin" },
  });
  console.log("Admin oluşturuldu → kullanıcı: admin | şifre: admin123");
}

main().finally(() => prisma.$disconnect());
