"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { useAuthStore } from "@/lib/store/authStore";
import type { ApiError } from "@/types/api.types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const loginSchema = z.object({
  emailOrPhone: z.string().min(3, "Enter your email or phone"),
  password: z.string().min(1, "Enter your password"),
});
type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const login = useAuthStore((s) => s.login);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (hasHydrated && isAuthenticated) {
      router.replace("/queue");
    }
  }, [hasHydrated, isAuthenticated, router]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values);
      router.replace("/queue");
    } catch (err) {
      const message = (err as ApiError)?.message ?? (err as Error)?.message ?? "Login failed";
      toast.error(message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
          CMC
        </div>
        <h1 className="font-heading text-xl font-bold text-charcoal">Inspector Sign In</h1>
        <p className="mt-1 text-sm text-gray-500">Check My Car — field inspection app</p>
      </div>

      <Card className="w-full max-w-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-charcoal">
              Email or phone
            </label>
            <input
              {...register("emailOrPhone")}
              autoComplete="username"
              className="h-12 w-full rounded-input border border-gray-300 px-3 outline-none focus:border-primary"
              placeholder="you@carboy.in"
            />
            {errors.emailOrPhone && (
              <p className="mt-1 text-xs text-danger">{errors.emailOrPhone.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-charcoal">Password</label>
            <input
              {...register("password")}
              type="password"
              autoComplete="current-password"
              className="h-12 w-full rounded-input border border-gray-300 px-3 outline-none focus:border-primary"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
