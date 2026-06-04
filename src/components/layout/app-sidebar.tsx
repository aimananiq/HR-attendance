"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  CalendarCheck,
  CalendarDays,
} from "lucide-react";
import { signOut } from "next-auth/react";

interface SidebarProps {
  className?: string;
}

export function AppSidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const staffRoutes = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
      active: pathname === "/dashboard",
    },
    {
      label: "My Records",
      icon: FileText,
      href: "/dashboard/staff/records",
      active: pathname === "/dashboard/staff/records",
    },
    {
      label: "Apply Leave",
      icon: CalendarCheck,
      href: "/dashboard/staff/leave",
      active: pathname === "/dashboard/staff/leave",
    },
  ];

  const adminRoutes = [
    {
      label: "Admin Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard/admin",
      active: pathname === "/dashboard/admin",
    },
    {
      label: "Attendance",
      icon: Clock,
      href: "/dashboard/admin/attendance",
      active: pathname === "/dashboard/admin/attendance",
    },
    {
      label: "Leave Requests",
      icon: CalendarDays,
      href: "/dashboard/admin/leaves",
      active: pathname === "/dashboard/admin/leaves",
    },
    {
      label: "User Management",
      icon: Users,
      href: "/dashboard/admin/users",
      active: pathname === "/dashboard/admin/users",
    },
  ];

  const routes = isAdmin ? [...staffRoutes, ...adminRoutes] : staffRoutes;

  return (
    <div className={cn("flex h-full w-72 flex-col border-r border-slate-200/60 bg-white shadow-sm", className)}>
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 p-2 shadow-md shadow-purple-200/50">
          <Image src="/logo.svg" alt="Logo" width={28} height={28} className="object-contain" />
        </div>
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-base font-bold tracking-tight text-transparent">Attendance System</span>
        </Link>
      </div>

      <ScrollArea className="flex-1 px-4 py-6">
        {isAdmin && (
          <div className="mb-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Admin</p>
          </div>
        )}
        <nav className="flex flex-col gap-2">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-300",
                route.active
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-purple-300/40"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300",
                  route.active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-400 group-hover:bg-white group-hover:text-indigo-600"
                )}
              >
                <route.icon className="h-4 w-4" />
              </div>
              {route.label}
            </Link>
          ))}
        </nav>
      </ScrollArea>

      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-slate-50 to-purple-50 p-4 shadow-sm ring-1 ring-purple-100/50">
          <Avatar className="h-10 w-10 ring-2 ring-purple-200">
            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white">
              {session?.user?.name?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold truncate text-slate-900">{session?.user?.name}</p>
            <p className="text-xs font-medium text-slate-500 truncate">{session?.user?.email}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-purple-600" />
              }
            >
              <Menu className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={
                  <Link href="/dashboard" className="text-slate-700" />
                }
              >
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="text-red-600 hover:bg-red-50 focus:bg-red-50 focus:text-red-700"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

export function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" className="lg:hidden border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900" />
        }
      >
        <Menu className="h-5 w-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <AppSidebar />
      </SheetContent>
    </Sheet>
  );
}
