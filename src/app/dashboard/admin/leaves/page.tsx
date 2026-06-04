import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAllLeaveRequests } from "@/actions/leave";
import { LeaveTable } from "@/components/admin/leave-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminLeavesPage() {
  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const leaveRequests = await getAllLeaveRequests();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Leave Management</h2>
        <p className="text-muted-foreground">
          Approve or reject employee leave requests
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Leave Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <LeaveTable data={leaveRequests} />
        </CardContent>
      </Card>
    </div>
  );
}
