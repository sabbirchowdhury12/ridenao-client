"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    router.replace(user ? dashboardPath(user.role) : "/login?returnTo=%2Fdashboard");
  }, [isLoading, router, user]);

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4">
      <p className="text-sm text-muted">Opening your role dashboard…</p>
    </main>
  );
}
