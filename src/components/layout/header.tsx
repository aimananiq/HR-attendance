"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

interface HeaderProps {
  userName: string;
}

export function Header({ userName }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-slate-200/60 bg-white/80 px-6 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="h-8 w-1 rounded-full bg-gradient-to-b from-indigo-500 to-purple-500" />
        <h1 className="text-lg font-semibold tracking-tight text-slate-800">
          Welcome back, <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{userName}</span>
        </h1>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="group flex items-center gap-2 border-slate-200 bg-white text-slate-600 transition-all hover:border-red-200 hover:bg-red-50/50 hover:text-red-600"
      >
        <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        <span className="hidden sm:inline font-medium">Logout</span>
      </Button>
    </header>
  );
}
