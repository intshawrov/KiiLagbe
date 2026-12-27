"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Home,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Wallet,
  X,
} from "lucide-react";
import Logo from "@/components/shared/Logo";
import { ThemeToggle } from "@/lib/theme";
import { toast } from "@/lib/theme";

type NavItem = { href: string; label: string; icon: typeof Home };

const NAVS: Record<string, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user", label: "Saved Listings", icon: Package },
    { href: "/dashboard/user", label: "Profile Settings", icon: Settings },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller", label: "My Listings", icon: Package },
    { href: "/dashboard/seller", label: "Add Listing", icon: PlusCircle },
    { href: "/dashboard/seller", label: "Incoming Orders", icon: ClipboardList },
    { href: "/dashboard/seller", label: "Seller Application", icon: Store },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin", label: "All Users", icon: Users },
    { href: "/dashboard/admin", label: "Listings & Approvals", icon: Package },
    { href: "/dashboard/admin", label: "Orders", icon: ListOrdered },
    { href: "/dashboard/admin", label: "Payments", icon: Wallet },
    { href: "/dashboard/admin", label: "Seller Applications", icon: Store },
    { href: "/dashboard/admin", label: "Settings", icon: Settings },
  ],
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const segment = pathname.split("/")[2] || "user";
  const nav = NAVS[segment] || NAVS.user;
  const roleLabel = segment === "seller" ? "Seller" : segment === "admin" ? "Admin" : "User";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between p-4">
        <Logo />
        <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="grid size-9 place-items-center rounded-full border lg:hidden">
          <X className="size-4" />
        </button>
      </div>
      <p className="px-5 pb-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
        {roleLabel} dashboard
      </p>
      <nav className="flex-1 space-y-1 px-3" aria-label="Dashboard">
        {nav.map((item, i) => (
          <Link
            key={`${item.label}-${i}`}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              i === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <item.icon className="size-4.5" /> {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 px-3 pb-4">
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted">
          <Home className="size-4.5" /> Back to marketplace
        </Link>
        <button
          type="button"
          onClick={() => toast("Authentication arrives in the next phase.")}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted"
        >
          <LogOut className="size-4.5" /> Sign out (soon)
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-card lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/50" />
          <aside className="absolute left-0 top-0 h-full w-64 border-r bg-card shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-full border lg:hidden">
            <Menu className="size-5" />
          </button>
          <p className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck className="size-4 text-primary" />
            Kiilagbe {roleLabel} Dashboard
            <span className="hidden text-xs font-medium text-muted-foreground sm:inline">(Phase 1 scaffold — no sign-in required)</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/dashboard/user" className="hidden rounded-full border px-3 py-1.5 text-xs font-bold hover:bg-muted sm:inline">User</Link>
            <Link href="/dashboard/seller" className="hidden rounded-full border px-3 py-1.5 text-xs font-bold hover:bg-muted sm:inline">Seller</Link>
            <Link href="/dashboard/admin" className="hidden rounded-full border px-3 py-1.5 text-xs font-bold hover:bg-muted sm:inline">Admin</Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
