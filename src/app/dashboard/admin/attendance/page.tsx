import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAllAttendance } from "@/actions/users";
import { AttendanceTable } from "@/components/admin/attendance-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminAttendancePage() {
  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const attendance = await getAllAttendance();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Attendance Management</h2>
        <p className="text-muted-foreground">
          View and manage all employee attendance records
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Attendance Records</CardTitle>
        </CardHeader>
        <CardContent>
          <AttendanceTable data={attendance} />
        </CardContent>
      </Card>
    </div>
  );
}
