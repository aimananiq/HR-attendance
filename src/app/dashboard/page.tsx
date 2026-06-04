import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getTodayAttendance } from "@/actions/attendance";
import { getUserLeaveRequests } from "@/actions/leave";
import { ClockButton } from "@/components/staff/clock-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Clock, FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function StaffDashboard() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const todayAttendance = await getTodayAttendance();
  const leaveRequests = await getUserLeaveRequests(session.user.id);

  const serializedAttendance = todayAttendance
    ? {
        ...todayAttendance,
        clockInTime: todayAttendance.clockInTime.toISOString(),
        clockOutTime: todayAttendance.clockOutTime?.toISOString() ?? null,
      }
    : null;

  const pendingLeaves = leaveRequests.filter((lr) => lr.status === "PENDING").length;
  const approvedLeaves = leaveRequests.filter((lr) => lr.status === "APPROVED").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Staff Dashboard</h2>
        <p className="text-muted-foreground">
          Manage your attendance and leave requests
        </p>
      </div>

      <div className="flex justify-center">
        <ClockButton todayAttendance={serializedAttendance} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today Status</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {todayAttendance ? (
                todayAttendance.clockOutTime ? (
                  <Badge variant="default" className="bg-green-500">Completed</Badge>
                ) : (
                  <Badge variant="default" className="bg-blue-500">Clocked In</Badge>
                )
              ) : (
                <Badge variant="secondary">Not Started</Badge>
              )}
            </div>
            {todayAttendance?.clockInTime && (
              <p className="text-xs text-muted-foreground mt-1">
                In: {new Date(todayAttendance.clockInTime).toLocaleTimeString()}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Leaves</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingLeaves}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Leaves</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedLeaves}</div>
            <p className="text-xs text-muted-foreground">This year</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Link
              href="/dashboard/staff/records"
              className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted"
            >
              View My Records
            </Link>
            <Link
              href="/dashboard/staff/leave"
              className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted"
            >
              Apply for Leave
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Leave Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {leaveRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground">No leave requests</p>
            ) : (
              <div className="space-y-2">
                {leaveRequests.slice(0, 3).map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-2 border rounded"
                  >
                    <div>
                      <p className="text-sm font-medium">{request.leaveType}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(request.startDate).toLocaleDateString()} -{" "}
                        {new Date(request.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        request.status === "APPROVED"
                          ? "default"
                          : request.status === "REJECTED"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {request.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
