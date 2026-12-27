"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, PlusCircle, Search, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/lib/theme";
import Logo from "@/components/shared/Logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(query.trim() ? `/browse?search=${encodeURIComponent(query.trim())}` : "/browse");
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 lg:px-8">
        <Logo />

        <nav className="ml-4 hidden items-center gap-5 text-sm font-semibold lg:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-muted-foreground transition hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden min-w-0 flex-1 max-w-xs items-center md:flex" role="search">
          <label className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="h-9 w-full rounded-full border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary"
            />
          </label>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ThemeToggle />
          <Link href="/login" className={buttonVariants({ variant: "ghost", className: "hidden sm:inline-flex font-semibold" })}>
            Login
          </Link>
          <Link href="/register" className={buttonVariants({ variant: "outline", className: "hidden sm:inline-flex font-semibold" })}>
            Register
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="grid size-10 place-items-center rounded-full border lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t px-4 py-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-3 md:hidden" role="search">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                className="h-10 w-full rounded-full border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary"
              />
            </label>
          </form>
          <nav className="flex flex-col gap-1 text-sm font-semibold" aria-label="Mobile">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-muted">
                {l.label}
              </Link>
            ))}
            <div className="mt-3 flex gap-2 px-3">
              <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline", className: "flex-1" })}>Login</Link>
              <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline", className: "flex-1" })}>Register</Link>
              <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants({ className: "flex-1 font-bold" })}>Sell Now</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
