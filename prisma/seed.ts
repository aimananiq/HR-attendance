import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const adminPassword = await bcrypt.hash("admin123", 12);
  const staffPassword = await bcrypt.hash("staff123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@example.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const staff1 = await prisma.user.upsert({
    where: { email: "john@example.com" },
    update: {},
    create: {
      name: "John Doe",
      email: "john@example.com",
      password: staffPassword,
      role: "STAFF",
    },
  });

  const staff2 = await prisma.user.upsert({
    where: { email: "jane@example.com" },
    update: {},
    create: {
      name: "Jane Smith",
      email: "jane@example.com",
      password: staffPassword,
      role: "STAFF",
    },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await prisma.attendance.upsert({
    where: {
      userId_date: {
        userId: staff1.id,
        date: today,
      },
    },
    update: {},
    create: {
      userId: staff1.id,
      date: today,
      clockInTime: new Date(today.getTime() + 9 * 60 * 60 * 1000),
      clockOutTime: new Date(today.getTime() + 17 * 60 * 60 * 1000),
      totalHours: 8,
    },
  });

  await prisma.attendance.upsert({
    where: {
      userId_date: {
        userId: staff2.id,
        date: today,
      },
    },
    update: {},
    create: {
      userId: staff2.id,
      date: today,
      clockInTime: new Date(today.getTime() + 8 * 60 * 60 * 1000),
    },
  });

  await prisma.attendance.upsert({
    where: {
      userId_date: {
        userId: staff1.id,
        date: yesterday,
      },
    },
    update: {},
    create: {
      userId: staff1.id,
      date: yesterday,
      clockInTime: new Date(yesterday.getTime() + 9 * 60 * 60 * 1000),
      clockOutTime: new Date(yesterday.getTime() + 17 * 60 * 60 * 1000),
      totalHours: 8,
    },
  });

  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  await prisma.leaveRequest.create({
    data: {
      userId: staff1.id,
      leaveType: "ANNUAL",
      startDate: nextWeek,
      endDate: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
      reason: "Family vacation",
      status: "PENDING",
    },
  });

  const nextMonth = new Date(today);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  await prisma.leaveRequest.create({
    data: {
      userId: staff2.id,
      leaveType: "SICK",
      startDate: nextMonth,
      endDate: new Date(nextMonth.getTime() + 1 * 24 * 60 * 60 * 1000),
      reason: "Medical appointment",
      status: "APPROVED",
    },
  });

  console.log("Database seeded successfully!");
  console.log("Admin credentials: admin@example.com / admin123");
  console.log("Staff credentials: john@example.com / staff123");
  console.log("Staff credentials: jane@example.com / staff123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
