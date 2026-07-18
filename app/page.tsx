"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { FloralRain } from "@/components/floral/FloralRain";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/context";

export default function HomePage() {
  const { user, loading } = useAuth();
  const startHref = !loading && user ? "/events" : "/login";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-background via-background to-secondary/40 px-6">
      <FloralRain density="normal" />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 max-w-xl rounded-2xl border border-gold/30 bg-card/90 p-10 text-center shadow-2xl backdrop-blur-sm"
      >
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-gold">Together Forever</p>
        <h1 className="mb-6 text-balance font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
          Start your engagement planning of Triparna and Anindya
        </h1>
        <Button asChild size="lg" className="group">
          <Link href={startHref}>
            Begin Planning
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </motion.div>
    </main>
  );
}
