"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, Crown, Home, LayoutDashboard, ListOrdered, LogOut, Menu, Package, PlusCircle, Settings, ShieldCheck, ShoppingBag, Star, Store, Users, Wallet, X } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { ThemeToggle, toast } from "@/lib/theme";
import { signOut, useSession } from "@/lib/auth-client";
import { getMe } from "@/lib/api";
import type { AppUser } from "@/types";

type NavItem = { href: string; label: string; icon: typeof Home };
const NAVS: Record<string, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user?tab=orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user?tab=wishlist", label: "Wishlist", icon: Package },
    { href: "/dashboard/user?tab=reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user?tab=seller", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user?tab=profile", label: "Profile Settings", icon: Settings },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller?tab=listings", label: "My Listings", icon: Package },
    { href: "/dashboard/seller?tab=create", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller?tab=sales", label: "My Sales", icon: ClipboardList },
    { href: "/dashboard/seller?tab=purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/seller?tab=subscription", label: "Subscription", icon: Crown },
    { href: "/dashboard/seller?tab=profile", label: "Seller Profile", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin?tab=users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin?tab=sellers", label: "Seller Applications", icon: Store },
    { href: "/dashboard/admin?tab=listings", label: "Manage Listings", icon: Package },
    { href: "/dashboard/admin?tab=categories", label: "Categories", icon: ListOrdered },
    { href: "/dashboard/admin?tab=orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin?tab=transactions", label: "Transactions", icon: Wallet },
    { href: "/dashboard/admin?tab=reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/admin?tab=subscriptions", label: "Subscriptions", icon: Crown },
  ],
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState<AppUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const segment = pathname.split("/")[2] || "user";
  const nav = NAVS[segment] || NAVS.user;
  const roleLabel = segment === "seller" ? "Seller" : segment === "admin" ? "Admin" : "User";

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace(`/login?next=${encodeURIComponent(pathname)}`); return; }
    getMe().then((u) => {
      setMe(u);
      const seg: string = segment;
      const allowed = u.role === "admin" || seg === "user" || (seg === "seller" && u.role === "seller");
      if (!allowed && segment !== "user") router.replace("/unauthorized");
      setChecked(true);
    }).catch(() => router.replace("/login"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, isPending]);

  const logout = async () => { await signOut(); toast("Signed out. See you soon!"); router.push("/"); };
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between p-4"><Logo /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="grid size-9 place-items-center rounded-full border lg:hidden"><X className="size-4" /></button></div>
      <p className="px-5 pb-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{roleLabel} dashboard{me ? ` · ${me.role}` : ""}</p>
      <nav className="flex-1 space-y-1 px-3" aria-label="Dashboard">
        {nav.map((item) => (
          <Link key={item.label} href={item.href} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground"><item.icon className="size-4.5" /> {item.label}</Link>
        ))}
      </nav>
      <div className="space-y-1 px-3 pb-4">
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted"><Home className="size-4.5" /> Back to marketplace</Link>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted"><LogOut className="size-4.5" /> Sign out</button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-card lg:block">{sidebar}</aside>
      {mobileOpen && (<div className="fixed inset-0 z-50 lg:hidden"><button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/50" /><aside className="absolute left-0 top-0 h-full w-64 border-r bg-card shadow-xl">{sidebar}</aside></div>)}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-full border lg:hidden"><Menu className="size-5" /></button>
          <p className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="size-4 text-primary" /> KiiLagbe {roleLabel} Dashboard</p>
          <div className="ml-auto flex items-center gap-2"><ThemeToggle /></div>
        </header>
        <main className="mx-auto max-w-6xl p-4 lg:p-8">{checked || segment === "user" ? children : <div className="grid place-items-center py-20 text-muted-foreground">Checking your session…</div>}</main>
      </div>
    </div>
  );
}
