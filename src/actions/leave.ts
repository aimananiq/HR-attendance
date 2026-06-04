"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { LeaveType } from "@prisma/client";

export async function submitLeaveAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  const leaveType = formData.get("leaveType") as LeaveType;
  const startDate = new Date(formData.get("startDate") as string);
  const endDate = new Date(formData.get("endDate") as string);
  const reason = formData.get("reason") as string;

  if (!leaveType || !startDate || !endDate || !reason) {
    return { success: false, error: "All fields are required" };
  }

  if (endDate < startDate) {
    return { success: false, error: "End date must be after start date" };
  }

  await prisma.leaveRequest.create({
    data: {
      userId: session.user.id,
      leaveType,
      startDate,
      endDate,
      reason,
    },
  });

  revalidatePath("/dashboard/staff/leave");
  return { success: true };
}

export async function getUserLeaveRequests(userId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  return await prisma.leaveRequest.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAllLeaveRequests() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return [];
  }

  return await prisma.leaveRequest.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function approveLeaveAction(leaveId: string) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  await prisma.leaveRequest.update({
    where: { id: leaveId },
    data: { status: "APPROVED" },
  });

  revalidatePath("/dashboard/admin/leaves");
  return { success: true };
}

export async function rejectLeaveAction(leaveId: string) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  await prisma.leaveRequest.update({
    where: { id: leaveId },
    data: { status: "REJECTED" },
  });

  revalidatePath("/dashboard/admin/leaves");
  return { success: true };
}
