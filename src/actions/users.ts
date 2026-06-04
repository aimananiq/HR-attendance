"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export async function getAdminStats() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalStaff,
    presentToday,
    onLeaveToday,
    pendingLeaves,
  ] = await Promise.all([
    prisma.user.count({
      where: { role: "STAFF" },
    }),
    prisma.attendance.count({
      where: {
        date: today,
        clockOutTime: null,
      },
    }),
    prisma.leaveRequest.count({
      where: {
        startDate: { lte: today },
        endDate: { gte: today },
        status: "APPROVED",
      },
    }),
    prisma.leaveRequest.count({
      where: { status: "PENDING" },
    }),
  ]);

  return {
    totalStaff,
    presentToday,
    onLeaveToday,
    pendingLeaves,
  };
}

export async function getAllUsers() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return [];
  }

  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createUserAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as Role;

  if (!name || !email || !password || !role) {
    return { success: false, error: "All fields are required" };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return { success: false, error: "Email already exists" };
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role,
    },
  });

  revalidatePath("/dashboard/admin/users");
  return { success: true };
}

export async function updateUserAction(userId: string, formData: FormData) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const role = formData.get("role") as Role;

  if (!name || !email || !role) {
    return { success: false, error: "All fields are required" };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { name, email, role },
  });

  revalidatePath("/dashboard/admin/users");
  return { success: true };
}

export async function toggleUserRoleAction(userId: string) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return { success: false, error: "User not found" };
  }

  const newRole = user.role === "ADMIN" ? "STAFF" : "ADMIN";

  await prisma.user.update({
    where: { id: userId },
    data: { role: newRole },
  });

  revalidatePath("/dashboard/admin/users");
  return { success: true };
}

export async function getAllAttendance() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return [];
  }

  return await prisma.attendance.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { date: "desc" },
  });
}

export async function updateAttendanceAction(
  attendanceId: string,
  formData: FormData
) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const clockInTime = formData.get("clockInTime") as string;
  const clockOutTime = formData.get("clockOutTime") as string;
  const notes = formData.get("notes") as string;

  const clockIn = new Date(clockInTime);
  const clockOut = clockOutTime ? new Date(clockOutTime) : null;
  const totalHours = clockOut
    ? (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60)
    : null;

  await prisma.attendance.update({
    where: { id: attendanceId },
    data: {
      clockInTime: clockIn,
      clockOutTime: clockOut,
      totalHours,
      notes,
    },
  });

  revalidatePath("/dashboard/admin/attendance");
  return { success: true };
}
