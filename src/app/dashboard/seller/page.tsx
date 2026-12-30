"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Crown, Eye, Pencil, Trash2 } from "lucide-react";
import { cancelSubscription, createListing, CONDITION_OPTIONS, deleteListing, getCategories, getMe, getMyListings, getMyOrders, getMySales, getMySubscription, getSellerAnalytics, subscriptionCheckout, updateListing, updateMe, updateOrderStatus, money } from "@/lib/api";
import type { AppUser, Category, Listing, Order } from "@/types";
import EmptyState from "@/components/shared/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "@/lib/theme";
import { ErrorBox, Loading, OrderCard, StatCard, inputCls, selectCls } from "@/components/dashboard/ui";

const TABS = ["overview", "listings", "create", "sales", "purchases", "subscription", "profile"] as const;

function ListingForm({ categories, initial, onDone }: { categories: Category[]; initial?: Listing | null; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState<string[]>((initial?.images as string[]) || (initial?.image ? [initial.image as string] : []));
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    const fd = new FormData(e.currentTarget);
    files.forEach((f) => fd.append("images", f));
    if (urls.length) fd.set("images", JSON.stringify(urls));
    try { if (initial) await updateListing(initial._id, fd); else await createListing(fd); toast(initial ? "Listing updated (re-review may apply)." : "Listing created — pending admin approval."); onDone(); }
    catch (err) { toast(err instanceof Error ? err.message : "Could not save listing.", false); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-6">
      <label className="block"><span className="mb-1.5 block text-sm font-semibold">Title *</span><input name="title" required defaultValue={initial?.title} className={inputCls} /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-semibold">Description *</span><textarea name="description" required defaultValue={initial?.description} rows={4} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Price (BDT) *</span><input name="price" required type="number" min="1" defaultValue={initial?.price} className={inputCls} /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Condition *</span><select name="condition" defaultValue={initial?.condition || "used"} className={selectCls}>{CONDITION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Category *</span><select name="category" required defaultValue={initial?.category || ""} className={selectCls}><option value="">Select…</option>{categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}</select></label>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Location *</span><input name="location" required defaultValue={initial?.location} className={inputCls} placeholder="Dhaka" /></label>
      </div>
      <label className="block"><span className="mb-1.5 block text-sm font-semibold">Image URLs (comma separated, optional)</span><input defaultValue={urls.join(", ")} onChange={(e) => setUrls(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} className={inputCls} placeholder="https://… , https://…" /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-semibold">Or upload images</span><input type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} className="text-sm" /></label>
      <button disabled={busy} className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:bg-[#14532D] disabled:opacity-60">{busy ? "Saving…" : initial ? "Save Changes" : "Submit for Approval"}</button>
    </form>
  );
}

function SellerContent() {
  const searchParams = useSearchParams(); const router = useRouter();
  const rawTab = searchParams.get("tab");
  const tab = (TABS.includes(rawTab as never) ? rawTab : "overview") as string;
  const [me, setMe] = useState<AppUser | null>(null);
  const [analytics, setAnalytics] = useState<Record<string, unknown> | null>(null);
  const [listings, setListings] = useState<Listing[]>([]); const [sales, setSales] = useState<Order[]>([]); const [purchases, setPurchases] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sub, setSub] = useState<{ isPremium?: boolean; subscription?: { status?: string; currentPeriodEnd?: string | null; cancelAtPeriodEnd?: boolean } } | null>(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [editing, setEditing] = useState<Listing | null>(null);
  const [profile, setProfile] = useState({ name: "", phone: "", address: "", image: "", businessName: "", businessDescription: "" });

  const load = useCallback(async () => {
    setError((e) => (e ? "" : e));
    try {
      const u = await getMe(); setMe(u);
      setProfile({ name: u.name || "", phone: u.phone || "", address: u.address || "", image: u.profileImage || u.image || "", businessName: u.businessName || "", businessDescription: u.businessDescription || "" });
      if (u.role === "seller" || u.role === "admin") {
        const [a, l, s, p, c, sb] = await Promise.all([getSellerAnalytics().catch(() => null), getMyListings({ limit: "50" }).catch(() => ({ listings: [] })), getMySales().catch(() => []), getMyOrders().catch(() => []), getCategories(), getMySubscription().catch(() => null)]);
        setAnalytics(a); setListings(l.listings); setSales(s); setPurchases(p); setCategories(c); setSub(sb);
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load seller dashboard."); } finally { setLoading(false); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
  useEffect(() => { load(); }, [load]);
  const setTab = (t: string) => router.push(`/dashboard/seller?tab=${t}`);

  if (loading) return <Loading text="Loading seller dashboard…" />;
  if (error) return <ErrorBox message={error} />;
  const approved = me?.role === "admin" || (me?.role === "seller" && me.sellerStatus === "approved");

  if (!approved) return (
    <div className="mx-auto max-w-2xl">
      <EmptyState title="Seller approval pending" message={me?.role === "seller" ? `Your seller status is "${me.sellerStatus}". You can view your application status here, but listing creation unlocks after an admin approves you.` : "You need an approved seller account to use this dashboard. Apply to become a seller from your buyer dashboard."}>
        <div className="flex flex-wrap justify-center gap-3"><Link href="/dashboard/user?tab=seller" className={buttonVariants()}>View / Submit Application</Link><Link href="/browse" className={buttonVariants({ variant: "outline" })}>Browse Listings</Link></div>
      </EmptyState>
    </div>
  );

  const a = (analytics || {}) as Record<string, number>;
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Seller Dashboard {sub?.isPremium && <span className="ml-2 rounded-full bg-amber-500 px-3 py-1 align-middle text-xs font-bold text-[#14532D]">PREMIUM</span>}</h1>
      <p className="text-sm text-muted-foreground">{me?.businessName || me?.name} · approved seller</p>
      <div className="mt-5 flex flex-wrap gap-2">{TABS.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${tab === t ? "bg-primary text-white" : "border bg-card hover:bg-muted"}`}>{t}</button>)}</div>

      {tab === "overview" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total listings" value={String(a.totalListings ?? listings.length)} />
            <StatCard label="Active listings" value={String(a.activeListings ?? listings.filter((l) => ["approved", "active"].includes(l.status || "")).length)} />
            <StatCard label="Pending listings" value={String(a.pendingListings ?? listings.filter((l) => l.status === "pending").length)} />
            <StatCard label="Sold listings" value={String(a.soldListings ?? listings.filter((l) => l.status === "sold").length)} />
            <StatCard label="Total orders" value={String(a.totalOrders ?? sales.length)} />
            <StatCard label="Total revenue" value={money(a.totalRevenue ?? 0)} />
            <StatCard label="Pending shipments" value={String(a.pendingShipments ?? sales.filter((o) => o.status === "confirmed").length)} />
            <StatCard label="Plan" value={sub?.isPremium ? "Premium" : "Free"} hint={sub?.isPremium ? "Unlimited listing allowance" : "Upgrade for more listings"} />
          </div>
          <section><h2 className="mb-3 font-extrabold">Recent orders</h2>{sales.length === 0 ? <p className="text-sm text-muted-foreground">No sales yet.</p> : <div className="space-y-3">{sales.slice(0, 5).map((o) => <OrderCard key={o._id} order={o} />)}</div>}</section>
        </div>
      )}

      {(tab === "listings" || tab === "create") && (
        <div className="mt-6 space-y-6">
          {(tab === "create" || editing) && <ListingForm categories={categories} initial={editing} onDone={() => { setEditing(null); setTab("listings"); load(); }} />}
          <div className="space-y-3">
            {listings.length === 0 ? <EmptyState title="No listings yet" message="Create your first listing — it will be reviewed before going public." /> : listings.map((l) => (
              <div key={l._id} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4">
                {l.images?.[0] || l.image ? <img src={(l.images?.[0] || l.image) as string} alt="" className="size-16 rounded-xl object-cover" /> : <div className="size-16 rounded-xl bg-muted" />}
                <div className="min-w-0 flex-1"><Link href={`/listings/${l._id}`} className="font-bold hover:text-primary">{l.title}</Link><p className="text-xs capitalize text-muted-foreground">{l.status} · {money(l.price)} · <Eye className="inline size-3.5" /> {l.views || 0} views</p></div>
                <button type="button" onClick={() => { setEditing(l); setTab("create"); }} className="inline-flex h-9 items-center gap-1 rounded-full border px-3 text-sm font-bold hover:bg-muted"><Pencil className="size-4" /> Edit</button>
                <button type="button" onClick={async () => { if (confirm("Delete this listing? Past orders are kept.")) { await deleteListing(l._id); toast("Listing deleted."); load(); } }} className="inline-flex h-9 items-center gap-1 rounded-full border px-3 text-sm font-bold text-red-600 hover:bg-red-50"><Trash2 className="size-4" /> Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "sales" && <div className="mt-6 space-y-3">{sales.length === 0 ? <EmptyState title="No sales yet" message="Sales will appear here once buyers pay." /> : sales.map((o) => <OrderCard key={o._id} order={o} actions={<>{o.status === "pending" && <button type="button" onClick={async () => { await updateOrderStatus(o._id, "confirmed"); toast("Order confirmed."); load(); }} className="h-9 rounded-full bg-primary px-4 text-sm font-bold text-white hover:bg-[#14532D]">Confirm Order</button>}{o.status === "confirmed" && <button type="button" onClick={async () => { await updateOrderStatus(o._id, "shipped"); toast("Marked as shipped. Buyer will confirm delivery."); load(); }} className="h-9 rounded-full bg-primary px-4 text-sm font-bold text-white hover:bg-[#14532D]">Mark as Shipped</button>}<span className="text-xs text-muted-foreground">Buyer: {o.buyer?.name || "—"} · {o.buyer?.email || ""}</span></>} />)}</div>}

      {tab === "purchases" && <div className="mt-6 space-y-3">{purchases.length === 0 ? <EmptyState title="No purchases yet" message="As a seller you can also buy from other sellers here." /> : purchases.map((o) => <OrderCard key={o._id} order={o} />)}</div>}

      {tab === "subscription" && (
        <div className="mt-6 max-w-xl rounded-2xl border bg-card p-6">
          <h2 className="flex items-center gap-2 font-extrabold"><Crown className="size-5 text-amber-500" /> Seller subscription</h2>
          <p className="mt-2 text-sm text-muted-foreground">Current plan: <strong>{sub?.isPremium ? "Premium Seller" : "Free"}</strong>{sub?.subscription?.status ? ` (${sub.subscription.status})` : ""}{sub?.subscription?.currentPeriodEnd ? ` · renews/cancels ${new Date(sub.subscription.currentPeriodEnd).toLocaleDateString()}` : ""}</p>
          {!sub?.isPremium && <p className="mt-1 text-sm text-muted-foreground">Premium: <strong>৳499/month</strong> — billed via Stripe, cancel anytime.</p>}
          {sub?.isPremium && <p className="mt-1 text-sm font-bold text-primary">Premium active · ৳499/month{sub.subscription?.cancelAtPeriodEnd ? " · cancels at period end" : ""}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            {!sub?.isPremium && <button type="button" onClick={async () => { try { const r = await subscriptionCheckout(); if (r.url) window.location.href = r.url; else toast(r.message || "Premium checkout is not configured yet (STRIPE_PREMIUM_PRICE_ID missing).", false); } catch (e) { toast(e instanceof Error ? e.message : "Checkout failed.", false); } }} className="h-11 rounded-lg bg-amber-500 px-5 font-bold text-[#14532D] hover:bg-amber-400">Upgrade to Premium</button>}
            {sub?.isPremium && !sub.subscription?.cancelAtPeriodEnd && <button type="button" onClick={async () => { await cancelSubscription(); toast("Premium will cancel at period end."); load(); }} className="h-11 rounded-lg border px-5 font-bold text-red-600 hover:bg-red-50">Cancel at Period End</button>}
            <Link href="/pricing" className={buttonVariants({ variant: "outline" })}>Compare Plans</Link>
          </div>
        </div>
      )}

      {tab === "profile" && (
        <form className="mt-6 max-w-xl space-y-4 rounded-2xl border bg-card p-6" onSubmit={async (e) => { e.preventDefault(); try { await updateMe(profile); toast("Seller profile updated."); load(); } catch (err) { toast(err instanceof Error ? err.message : "Update failed.", false); } }}>
          <h2 className="font-extrabold">Seller profile</h2>
          {(["name", "phone", "address", "image", "businessName", "businessDescription"] as const).map((k) => (
            <label key={k} className="block"><span className="mb-1.5 block text-sm font-semibold capitalize">{k === "image" ? "Profile image URL" : k}</span>{k === "businessDescription" ? <textarea value={profile[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} rows={3} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" /> : <input value={profile[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} className={inputCls} />}</label>
          ))}
          <p className="text-sm text-muted-foreground">{me?.email}</p>
          <button className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:bg-[#14532D]">Save Profile</button>
        </form>
      )}
    </div>
  );
}
export default function SellerDashboardPage() { return <Suspense fallback={<Loading />}><SellerContent /></Suspense>; }
