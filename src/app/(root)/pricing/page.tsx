"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { getMySubscription, getPlans, money, subscriptionCheckout } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "@/lib/theme";

interface Plan { id: string; name: string; priceBdt: number; activeListingLimit: number; features: string[]; configured?: boolean }
export default function PricingPage() {
  const router = useRouter(); const { data: session } = useSession();
  const [plans, setPlans] = useState<Plan[]>([]); const [busy, setBusy] = useState(false);
  const [sub, setSub] = useState<{ isPremium?: boolean; subscriptionStatus?: string } | null>(null);
  useEffect(() => { getPlans().then((d) => setPlans([d.free, d.premium])).catch(() => setPlans([{ id: "free", name: "Free", priceBdt: 0, activeListingLimit: 5, features: ["Basic seller dashboard", "Standard listing visibility"] }, { id: "premium", name: "Premium", priceBdt: 499, activeListingLimit: 999999, features: ["Premium badge", "Featured eligibility", "Advanced analytics"] }])); }, []);
  useEffect(() => { if (session?.user) getMySubscription().then(setSub).catch(() => setSub(null)); }, [session?.user]);
  async function upgrade() {
    if (!session?.user) { toast("Please login as a seller to upgrade.", false); router.push("/login?next=/pricing"); return; }
    setBusy(true);
    try { const r = await subscriptionCheckout(); if (r.url) window.location.href = r.url; else toast(r.message || "Premium checkout is not configured yet. Set STRIPE_PREMIUM_PRICE_ID on the server.", false); }
    catch (e) { toast(e instanceof Error ? e.message : "Checkout failed.", false); } finally { setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 lg:px-8">
      <div className="text-center"><p className="font-bold uppercase tracking-widest text-primary">Seller plans</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Simple pricing for sellers</h1><p className="mt-2 text-muted-foreground">Start free. Upgrade when you need more listings and visibility.</p></div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div key={p.id} className={`rounded-3xl border bg-card p-8 ${p.id === "premium" ? "relative border-amber-400 shadow-lg" : ""}`}>
            {p.id === "premium" && <span className="absolute -top-3 right-6 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-[#14532D]">POPULAR</span>}
            <h2 className="text-xl font-extrabold">{p.name}</h2>
            <p className="mt-3"><span className="text-4xl font-extrabold">{p.priceBdt ? money(p.priceBdt) : "Free"}</span>{p.priceBdt ? <span className="text-muted-foreground"> /month</span> : null}</p>
            <p className="mt-1 text-sm text-muted-foreground">{p.activeListingLimit >= 999999 ? "Very high active listing allowance" : `Up to ${p.activeListingLimit} active listings`}</p>
            <ul className="mt-5 space-y-2.5 text-sm">{p.features.map((f) => <li key={f} className="flex items-center gap-2"><Check className="size-4 text-primary" /> {f}</li>)}</ul>
            {p.id === "premium" ? (sub?.isPremium ? <><p className="mt-3 text-sm font-bold text-primary">Premium Seller — {sub.subscriptionStatus || "active"}</p><button type="button" disabled className="mt-4 h-11 w-full rounded-lg bg-primary/10 font-bold text-primary disabled:opacity-70">Premium Active · ৳499/month</button></> : <button type="button" disabled={busy} onClick={upgrade} className="mt-7 h-11 w-full rounded-lg bg-amber-500 font-bold text-[#14532D] hover:bg-amber-400 disabled:opacity-60">{busy ? "Redirecting…" : "Upgrade to Premium — ৳499/month"}</button>) : <Link href="/register" className="mt-7 flex h-11 items-center justify-center rounded-lg border font-bold hover:bg-muted">Start Free as Seller</Link>}
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">Subscriptions are billed through Stripe and can be cancelled anytime from your seller dashboard. Premium features unlock only after verified payment.</p>
    </div>
  );
}
