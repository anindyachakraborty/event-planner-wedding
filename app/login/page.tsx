"use client";

import { FloralRain } from "@/components/floral/FloralRain";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-background via-background to-secondary/40 px-6 py-12">
      <FloralRain density="normal" />
      <LoginForm />
    </main>
  );
}
