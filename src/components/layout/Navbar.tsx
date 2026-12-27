"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Heart, LogOut, Menu, Search, Settings, ShoppingBag, Store, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle, toast } from "@/lib/theme";
import Logo from "@/components/shared/Logo";
import UserAvatar from "@/components/shared/UserAvatar";
import { signOut, useSession } from "@/lib/auth-client";
import { dashboardPathFor, getMe, getNotifications, markAllRead, markNotificationRead } from "@/lib/api";
import type { AppUser, NotificationItem } from "@/types";

const LINKS = [
  { href: "/", label: "Home" }, { href: "/browse", label: "Browse Listings" }, { href: "/categories", label: "Categories" },
  { href: "/pricing", label: "Pricing" }, { href: "/about", label: "About Us" }, { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [me, setMe] = useState<AppUser | null>(null);
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    getMe().then(setMe).catch(() => setMe(null));
    getNotifications().then((r) => { setNotifs(r.notifications); setUnread(r.unreadCount); }).catch(() => {});
  }, [session]);

  const submitSearch = (e: React.FormEvent) => { e.preventDefault(); router.push(query.trim() ? `/browse?search=${encodeURIComponent(query.trim())}` : "/browse"); setOpen(false); };
  const logout = async () => { await signOut(); setMe(null); toast("Signed out. See you soon!"); router.push("/"); };
  const readAll = async () => { await markAllRead().catch(() => {}); setUnread(0); setNotifs((n) => n.map((x) => ({ ...x, isRead: true }))); };

  const dash = dashboardPathFor(me?.role);
  const userMenu = (
    <>
      <Link href={dash} onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"><ShoppingBag className="size-4" /> Dashboard</Link>
      {me?.role === "seller" && <Link href="/dashboard/seller" onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"><Store className="size-4" /> My Listings</Link>}
      <Link href="/dashboard/user?tab=orders" onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"><ShoppingBag className="size-4" /> My Orders</Link>
      <Link href="/dashboard/user?tab=wishlist" onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"><Heart className="size-4" /> Wishlist</Link>
      <Link href="/dashboard/user?tab=profile" onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"><Settings className="size-4" /> Profile Settings</Link>
      <button type="button" onClick={() => { setShowMenu(false); logout(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-muted"><LogOut className="size-4" /> Logout</button>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 lg:px-8">
        <Logo />
        <nav className="ml-2 hidden items-center gap-5 text-sm font-semibold xl:flex" aria-label="Primary">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className="text-muted-foreground transition hover:text-primary">{l.label}</Link>)}
        </nav>
        <form onSubmit={submitSearch} className="ml-auto hidden min-w-0 flex-1 max-w-xs items-center md:flex" role="search">
          <label className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" className="h-9 w-full rounded-full border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary" />
          </label>
        </form>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ThemeToggle />
          {session?.user ? (
            <>
              <div className="relative">
                <button type="button" aria-label="Notifications" onClick={() => { setShowNotifs((v) => !v); setShowMenu(false); }} className="relative grid size-10 place-items-center rounded-full border hover:bg-muted">
                  <Bell className="size-4" />{unread > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-white">{unread}</span>}
                </button>
                {showNotifs && (
                  <div className="absolute right-0 top-12 w-80 rounded-2xl border bg-card shadow-xl">
                    <div className="flex items-center justify-between px-4 py-3"><p className="font-bold text-sm">Notifications</p><button type="button" onClick={readAll} className="text-xs font-bold text-primary hover:underline">Mark all read</button></div>
                    <div className="max-h-80 overflow-y-auto pb-2">
                      {notifs.length === 0 ? <p className="px-4 py-3 text-sm text-muted-foreground">No notifications yet.</p> : notifs.map((n) => (
                        <button key={n._id} type="button" onClick={async () => { await markNotificationRead(n._id).catch(() => {}); setNotifs((x) => x.map((y) => y._id === n._id ? { ...y, isRead: true } : y)); setUnread((u) => Math.max(0, u - 1)); if (n.link) router.push(n.link); }} className="block w-full px-4 py-2.5 text-left hover:bg-muted">
                          <span className="flex items-center gap-2 text-sm font-bold">{n.title}{!n.isRead && <span className="size-2 rounded-full bg-primary" />}</span>
                          <span className="block text-xs text-muted-foreground">{n.message}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="relative">
                <button type="button" aria-label="Account menu" onClick={() => { setShowMenu((v) => !v); setShowNotifs(false); }} className="flex items-center gap-2">
                  <UserAvatar image={me?.profileImage || me?.image || (session.user as { image?: string | null }).image} name={me?.name || session.user.name || "Member"} className="size-9" />
                </button>
                {showMenu && <div className="absolute right-0 top-12 w-56 rounded-2xl border bg-card py-2 shadow-xl"><p className="px-3 py-1 text-xs text-muted-foreground">{me?.name || session.user.name} · {me?.role || "user"}</p>{userMenu}</div>}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: "ghost", className: "hidden sm:inline-flex font-semibold" })}>Login</Link>
              <Link href="/register" className={buttonVariants({ variant: "outline", className: "hidden sm:inline-flex font-semibold" })}>Register</Link>
            </>
          )}
          <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open} className="grid size-10 place-items-center rounded-full border lg:hidden">{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t px-4 py-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-3 md:hidden" role="search">
            <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" className="h-10 w-full rounded-full border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary" /></label>
          </form>
          <nav className="flex flex-col gap-1 text-sm font-semibold" aria-label="Mobile">
            {LINKS.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-muted">{l.label}</Link>)}
            {session?.user ? <div className="mt-2 rounded-xl border py-1">{userMenu}</div> : (
              <div className="mt-3 flex gap-2 px-1">
                <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline", className: "flex-1" })}>Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline", className: "flex-1" })}>Register</Link>
                <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants({ className: "flex-1 font-bold" })}>Sell Now</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
