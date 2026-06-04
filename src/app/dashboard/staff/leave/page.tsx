import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { LeaveForm } from "@/components/staff/leave-form";

export default async function ApplyLeavePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Apply for Leave</h2>
        <p className="text-muted-foreground">
          Submit a new leave request for approval
        </p>
      </div>
      <LeaveForm />
    </div>
  );
}
