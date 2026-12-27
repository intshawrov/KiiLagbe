import Link from "next/link";
import { ShieldCheck, Store, User } from "lucide-react";

const CARDS = [
  { href: "/dashboard/user", icon: User, title: "User Dashboard", desc: "Orders, saved listings, and profile — placeholder layout for Phase 1." },
  { href: "/dashboard/seller", icon: Store, title: "Seller Dashboard", desc: "Listings, incoming orders, and seller application — placeholder layout." },
  { href: "/dashboard/admin", icon: ShieldCheck, title: "Admin Dashboard", desc: "Users, approvals, orders, and payments oversight — placeholder layout." },
];

export default function DashboardIndexPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Dashboards</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Phase 1 visual scaffolds only — pick a dashboard to preview its layout. No authorization or live data yet.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {CARDS.map(({ href, icon: Icon, title, desc }) => (
          <Link key={href} href={href} className="rounded-2xl border bg-card p-6 transition hover:border-primary hover:shadow-md">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-5" />
            </span>
            <h2 className="mt-3 font-bold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
