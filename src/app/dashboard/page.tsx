"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { dashboardPathFor, getMe } from "@/lib/api";
export default function DashboardIndexPage() {
  const router = useRouter(); const { data: session, isPending } = useSession();
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace("/login"); return; }
    getMe().then((u) => router.replace(dashboardPathFor(u.role))).catch(() => router.replace("/dashboard/user"));
  }, [session, isPending, router]);
  return <p className="py-20 text-center text-muted-foreground">Redirecting to your dashboard…</p>;
}
