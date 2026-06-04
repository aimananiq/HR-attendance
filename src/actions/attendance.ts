"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function clockInAction() {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existingAttendance = await prisma.attendance.findUnique({
    where: {
      userId_date: {
        userId: session.user.id,
        date: today,
      },
    },
  });

  if (existingAttendance) {
    return { success: false, error: "Already clocked in today" };
  }

  await prisma.attendance.create({
    data: {
      userId: session.user.id,
      date: today,
      clockInTime: new Date(),
    },
  });

  revalidatePath("/dashboard");
  return { success: true };
}

export async function clockOutAction() {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const attendance = await prisma.attendance.findUnique({
    where: {
      userId_date: {
        userId: session.user.id,
        date: today,
      },
    },
  });

  if (!attendance) {
    return { success: false, error: "No clock in record found" };
  }

  if (attendance.clockOutTime) {
    return { success: false, error: "Already clocked out today" };
  }

  const clockOutTime = new Date();
  const totalHours =
    (clockOutTime.getTime() - attendance.clockInTime.getTime()) / (1000 * 60 * 60);

  await prisma.attendance.update({
    where: { id: attendance.id },
    data: {
      clockOutTime,
      totalHours,
    },
  });

  revalidatePath("/dashboard");
  return { success: true };
}

export async function getTodayAttendance() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return await prisma.attendance.findUnique({
    where: {
      userId_date: {
        userId: session.user.id,
        date: today,
      },
    },
  });
}

export async function getUserAttendance(userId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  return await prisma.attendance.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: 30,
  });
}
