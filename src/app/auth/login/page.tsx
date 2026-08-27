"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-10">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-10">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-sm">
            R
          </div>
          <span className="text-base font-semibold text-ink">Robin Clinic OS</span>
        </Link>
        <h1 className="text-[26px] font-semibold text-ink tracking-tight leading-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-[14px] text-muted">
          Sign in to your clinic dashboard
        </p>
      </div>

      <div className="bg-canvas border border-hairline/60 rounded-2xl shadow-elevated p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-[13px] font-medium">
              {error}
            </div>
          )}

          <Input
            label="Email"
            type="email"
            placeholder="you@clinic.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            required
          />

          <div className="flex items-center justify-between text-[13px]">
            <label className="flex items-center gap-2 text-body cursor-pointer">
              <input type="checkbox" className="rounded-lg border-hairline" />
              Remember me
            </label>
            <Link href="/auth/forgot-password" className="text-primary font-medium hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full h-11"
            isLoading={isLoading}
          >
            Sign In
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-[13px] text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/auth/register" className="text-primary font-medium hover:underline">
          Get started
        </Link>
      </p>
    </div>
  );
}
