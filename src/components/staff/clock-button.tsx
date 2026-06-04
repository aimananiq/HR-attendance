"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, LogIn, LogOut, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { clockInAction, clockOutAction } from "@/actions/attendance";
import { useRouter } from "next/navigation";

interface AttendanceRecord {
  id: string;
  clockInTime: Date | string;
  clockOutTime: Date | string | null;
  totalHours: number | null;
}

interface ClockButtonProps {
  todayAttendance: AttendanceRecord | null;
}

export function ClockButton({ todayAttendance }: ClockButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isClockedIn = todayAttendance && !todayAttendance.clockOutTime;
  const isClockedOut = todayAttendance && todayAttendance.clockOutTime;

  async function handleClockIn() {
    setIsLoading(true);
    try {
      const result = await clockInAction();
      if (result.success) {
        toast.success("Clocked in successfully", {
          description: `Time: ${new Date().toLocaleTimeString()}`,
        });
        router.refresh();
      } else {
        toast.error("Failed to clock in", { description: result.error });
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleClockOut() {
    setIsLoading(true);
    try {
      const result = await clockOutAction();
      if (result.success) {
        toast.success("Clocked out successfully", {
          description: `Time: ${new Date().toLocaleTimeString()}`,
        });
        router.refresh();
      } else {
        toast.error("Failed to clock out", { description: result.error });
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Clock className="h-6 w-6" />
          Time Clock
        </CardTitle>
        <p className="text-2xl font-bold mt-2">
          {mounted ? currentTime.toLocaleTimeString() : "--:--:--"}
        </p>
        <p className="text-sm text-gray-500">
          {mounted
            ? currentTime.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "Loading date..."}
        </p>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        {isClockedOut ? (
          <div className="flex flex-col items-center gap-2">
            <CheckCircle className="h-12 w-12 text-green-500" />
            <p className="text-lg font-semibold">Shift Complete</p>
            <p className="text-sm text-gray-500">
              Clocked in: {new Date(todayAttendance.clockInTime).toLocaleTimeString()}
            </p>
            <p className="text-sm text-gray-500">
              Clocked out: {new Date(todayAttendance.clockOutTime!).toLocaleTimeString()}
            </p>
            <p className="text-sm font-medium">
              Total: {todayAttendance.totalHours?.toFixed(2)} hours
            </p>
          </div>
        ) : isClockedIn ? (
          <>
            <div className="flex flex-col items-center gap-2">
              <LogIn className="h-12 w-12 text-blue-500" />
              <p className="text-lg font-semibold">Currently Clocked In</p>
              <p className="text-sm text-gray-500">
                Since: {new Date(todayAttendance.clockInTime).toLocaleTimeString()}
              </p>
            </div>
            <Button
              size="lg"
              variant="destructive"
              onClick={handleClockOut}
              disabled={isLoading}
              className="w-full"
            >
              <LogOut className="mr-2 h-5 w-5" />
              {isLoading ? "Clocking out..." : "Clock Out"}
            </Button>
          </>
        ) : (
          <Button
            size="lg"
            onClick={handleClockIn}
            disabled={isLoading}
            className="w-full"
          >
            <LogIn className="mr-2 h-5 w-5" />
            {isLoading ? "Clocking in..." : "Clock In"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
