import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserX, Clock } from "lucide-react";

interface StatsCardsProps {
  totalStaff: number;
  presentToday: number;
  onLeaveToday: number;
  pendingLeaves: number;
}

export function StatsCards({
  totalStaff,
  presentToday,
  onLeaveToday,
  pendingLeaves,
}: StatsCardsProps) {
  const stats = [
    {
      title: "Total Staff",
      value: totalStaff,
      description: "Registered employees",
      icon: Users,
      gradient: "from-blue-500 to-cyan-500",
      shadow: "shadow-blue-200/50",
      bg: "bg-blue-50",
    },
    {
      title: "Present Today",
      value: presentToday,
      description: "Currently clocked in",
      icon: UserCheck,
      gradient: "from-emerald-500 to-teal-500",
      shadow: "shadow-emerald-200/50",
      bg: "bg-emerald-50",
    },
    {
      title: "On Leave Today",
      value: onLeaveToday,
      description: "Approved leave",
      icon: UserX,
      gradient: "from-amber-500 to-orange-500",
      shadow: "shadow-amber-200/50",
      bg: "bg-amber-50",
    },
    {
      title: "Pending Requests",
      value: pendingLeaves,
      description: "Awaiting approval",
      icon: Clock,
      gradient: "from-indigo-500 to-purple-500",
      shadow: "shadow-purple-200/50",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card
          key={index}
          className={`group relative overflow-hidden border-0 bg-white shadow-lg ${stat.shadow} transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-${stat.gradient.split('-')[1]}-200/60`}
        >
          <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br ${stat.gradient} opacity-10 transition-all duration-300 group-hover:scale-150`} />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-500">{stat.title}</CardTitle>
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${stat.gradient} shadow-md text-white`}>
              <stat.icon className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold tracking-tight text-slate-900">{stat.value}</div>
            <p className="mt-1 text-xs font-medium text-slate-400">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
