"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Mail, Lock, Sparkles } from "lucide-react";
import Image from "next/image";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Login failed", { description: result.error });
      } else {
        toast.success("Welcome back!");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("An error occurred", { description: "Please try again later" });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative space-y-8">
      <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-purple-400/30 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="absolute top-1/2 right-10 h-40 w-40 rounded-full bg-pink-400/20 blur-3xl" />
      
      <div className="relative flex flex-col items-center space-y-4 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-2xl shadow-purple-300/50 ring-4 ring-white/20">
          <Image src="/logo.svg" alt="Logo" width={56} height={56} className="object-contain" priority />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-white drop-shadow-sm">Attendance System</h2>
          <p className="text-sm font-medium text-white/80">Sign in to manage your attendance and leave</p>
        </div>
      </div>

      <Card className="relative border-white/20 bg-white/95 shadow-2xl shadow-purple-900/20 backdrop-blur-xl">
        <div className="absolute inset-x-0 -top-px h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-xl" />
        <CardHeader className="space-y-1 pb-4">
          <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            Welcome back
          </CardTitle>
          <CardDescription className="text-slate-500">Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email" className="font-semibold text-slate-700">Email Address</FieldLabel>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md bg-indigo-50">
                      <Mail className="h-3 w-3 text-indigo-500" />
                    </div>
                    <Input
                      {...field}
                      id="email"
                      placeholder="you@example.com"
                      type="email"
                      aria-invalid={fieldState.invalid}
                      className="border-slate-200 bg-slate-50/50 pl-11 py-6 text-slate-900 shadow-sm transition-all focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="password" className="font-semibold text-slate-700">Password</FieldLabel>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md bg-purple-50">
                      <Lock className="h-3 w-3 text-purple-500" />
                    </div>
                    <Input
                      {...field}
                      id="password"
                      placeholder="••••••••"
                      type="password"
                      aria-invalid={fieldState.invalid}
                      className="border-slate-200 bg-slate-50/50 pl-11 py-6 text-slate-900 shadow-sm transition-all focus:border-purple-400 focus:bg-white focus:ring-2 focus:ring-purple-100"
                    />
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Button 
              type="submit" 
              className="group flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-base font-semibold text-white shadow-lg shadow-purple-300/50 transition-all hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl hover:shadow-purple-400/60 active:scale-[0.98]" 
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-5 w-5 animate-spin text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign In
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-xs font-medium text-white/60">
        &copy; 2026 IUC Attendance System. All reserved.
      </p>
    </div>
  );
}
