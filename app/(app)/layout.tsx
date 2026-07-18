"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { TopNav } from "@/components/nav/TopNav";
import { FloralRain } from "@/components/floral/FloralRain";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="relative min-h-screen">
        <FloralRain density="subtle" />
        <TopNav />
        <main className="container relative z-10 py-8">{children}</main>
      </div>
    </AuthGuard>
  );
}
