"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { banUser, createCategory, deleteCategory, deleteReview, getAdminAnalytics, getAdminListings, getAdminOrders, getAdminPayments, getAdminReviews, getAdminSubscriptions, getAdminUsers, getSellerApplications, money, reviewSellerApplication, setListingStatus, setUserRole, updateCategory } from "@/lib/api";
import type { AppUser, Category, Listing, Order, Review, SellerApplication } from "@/types";
import { getCategories } from "@/lib/api";
import EmptyState from "@/components/shared/EmptyState";
import { toast } from "@/lib/theme";
import { ErrorBox, Loading, StatCard, inputCls, selectCls } from "@/components/dashboard/ui";
import { fmtDate } from "@/lib/api";

const TABS = ["overview", "users", "sellers", "listings", "categories", "orders", "transactions", "reviews", "subscriptions"] as const;

function AdminContent() {
  const searchParams = useSearchParams(); const router = useRouter();
  const tab = (TABS.includes(searchParams.get("tab") as never) ? searchParams.get("tab") : "overview") as string;
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]); const [apps, setApps] = useState<SellerApplication[]>([]);
  const [listings, setListings] = useState<Listing[]>([]); const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]); const [payments, setPayments] = useState<Record<string, unknown>[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]); const [subs, setSubs] = useState<Record<string, unknown>[]>([]);
  const [search, setSearch] = useState(""); const [catForm, setCatForm] = useState({ name: "", description: "", image: "" });
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const [o, u, a, l, c, ord, p, r, s] = await Promise.all([
        getAdminAnalytics(), getAdminUsers({ limit: "50", search }).catch(() => ({ users: [] })), getSellerApplications().catch(() => ({ applications: [] })),
        getAdminListings({ limit: "50", search }).catch(() => ({ listings: [] })), getCategories(), getAdminOrders({ limit: "50" }).catch(() => ({ orders: [] })),
        getAdminPayments({ limit: "50" }).catch(() => ({ payments: [] })), getAdminReviews(search || undefined).catch(() => ({ reviews: [] })), getAdminSubscriptions().catch(() => ({ subscriptions: [] })),
      ]);
      setOverview(o); setUsers(u.users || []); setApps(a.applications || []); setListings(l.listings || []); setCategories(c); setOrders(ord.orders || []); setPayments(p.payments || p.transactions || []); setReviews(r.reviews || []); setSubs(s.subscriptions || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load admin data."); } finally { setLoading(false); }
  }, [search]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  const setTab = (t: string) => router.push(`/dashboard/admin?tab=${t}`);
  if (loading && !overview) return <Loading text="Loading admin dashboard…" />;
  if (error) return <ErrorBox message={error} />;
  const ov = (overview || {}) as Record<string, number>;
  const act = async (fn: () => Promise<unknown>, msg: string) => { try { await fn(); toast(msg); load(); } catch (e) { toast(e instanceof Error ? e.message : "Action failed.", false); } };

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Admin Dashboard</h1>
      <p className="text-sm text-muted-foreground">Platform overview, users, sellers, listings, orders & subscriptions (MongoDB aggregations).</p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {TABS.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-full px-3.5 py-2 text-sm font-bold capitalize ${tab === t ? "bg-primary text-white" : "border bg-card hover:bg-muted"}`}>{t}</button>)}
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="ml-auto h-10 w-48 rounded-full border bg-card px-4 text-sm outline-none focus:border-primary" />
      </div>

      {tab === "overview" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total users" value={String(ov.totalUsers ?? 0)} /><StatCard label="Total sellers" value={String(ov.totalSellers ?? 0)} />
            <StatCard label="Pending seller apps" value={String(ov.pendingApplications ?? 0)} /><StatCard label="Total listings" value={String(ov.totalListings ?? 0)} />
            <StatCard label="Pending listings" value={String(ov.pendingListings ?? 0)} /><StatCard label="Total orders" value={String(ov.totalOrders ?? 0)} />
            <StatCard label="Total revenue" value={money(ov.totalRevenue ?? 0)} />
            <StatCard label="Monthly revenue (latest)" value={money(Array.isArray(overview?.monthlyRevenue) ? ((overview.monthlyRevenue as { revenue?: number }[]).at(-1)?.revenue ?? 0) : 0)} />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border bg-card p-5"><h3 className="font-extrabold">Monthly order trends</h3><ul className="mt-3 space-y-1 text-sm">{Array.isArray(overview?.monthlyOrders) && (overview.monthlyOrders as { _id: string; count: number }[]).map((m) => <li key={m._id} className="flex justify-between"><span>{m._id}</span><strong>{m.count}</strong></li>)}</ul></div>
            <div className="rounded-2xl border bg-card p-5"><h3 className="font-extrabold">Popular categories</h3><ul className="mt-3 space-y-1 text-sm">{Array.isArray(overview?.popularCategories) && (overview.popularCategories as { _id: string; count: number }[]).map((c) => <li key={String(c._id)} className="flex justify-between"><span>{c._id || "—"}</span><strong>{c.count}</strong></li>)}</ul></div>
            <div className="rounded-2xl border bg-card p-5"><h3 className="font-extrabold">Listing status distribution</h3><ul className="mt-3 space-y-1 text-sm">{Array.isArray(overview?.listingStatusDistribution) && (overview.listingStatusDistribution as { _id: string; count: number }[]).map((s) => <li key={s._id} className="flex justify-between capitalize"><span>{s._id}</span><strong>{s.count}</strong></li>)}</ul></div>
            <div className="rounded-2xl border bg-card p-5"><h3 className="font-extrabold">Seller application trends</h3><ul className="mt-3 space-y-1 text-sm">{Array.isArray(overview?.sellerApplicationTrends) && (overview.sellerApplicationTrends as { _id: string; count: number }[]).map((s) => <li key={s._id} className="flex justify-between"><span>{s._id}</span><strong>{s.count}</strong></li>)}</ul></div>
          </div>
        </div>
      )}

      {tab === "users" && <div className="mt-6 space-y-3">{users.length === 0 ? <EmptyState title="No users found" message="Try a different search." /> : users.map((u) => (
        <div key={u._id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
          <div className="min-w-0 flex-1"><p className="font-bold">{u.name} <span className="text-xs font-semibold text-muted-foreground">({u.email})</span></p><p className="text-xs capitalize text-muted-foreground">{u.role} · {u.sellerStatus || "—"} · joined {fmtDate(u.createdAt)}{u.isBanned ? " · BANNED" : ""}</p></div>
          <select value={u.role} onChange={(e) => act(() => setUserRole(u._id, e.target.value), "Role updated.")} className="h-9 w-32 rounded-lg border px-2 text-sm"><option value="user">user</option><option value="seller">seller</option><option value="admin">admin</option></select>
          <button type="button" onClick={() => act(() => banUser(u._id, !u.isBanned), u.isBanned ? "User unbanned." : "User banned.")} className={`h-9 rounded-full px-4 text-sm font-bold ${u.isBanned ? "bg-primary text-white" : "border text-red-600 hover:bg-red-50"}`}>{u.isBanned ? "Unban" : "Ban"}</button>
        </div>))}</div>}

      {tab === "sellers" && <div className="mt-6 space-y-3">{apps.length === 0 ? <EmptyState title="No seller applications" message="New applications from buyers will appear here." /> : apps.map((a) => (
        <div key={a._id} className="rounded-2xl border bg-card p-4">
          <p className="font-bold">{a.businessName} <span className="text-xs capitalize text-muted-foreground">· {a.status}</span></p>
          <p className="text-sm text-muted-foreground">{a.user?.name} ({a.user?.email}) — {a.businessDescription}</p>
          {a.nidOrDocument && <a href={a.nidOrDocument.startsWith("http") ? a.nidOrDocument : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}${a.nidOrDocument}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-primary hover:underline">View document</a>}
          {a.status === "pending" && <div className="mt-3 flex gap-2"><button type="button" onClick={() => act(() => reviewSellerApplication(a._id, "approved"), "Seller approved.")} className="h-9 rounded-full bg-primary px-4 text-sm font-bold text-white">Approve</button><button type="button" onClick={() => act(() => reviewSellerApplication(a._id, "rejected"), "Seller rejected.")} className="h-9 rounded-full border px-4 text-sm font-bold text-red-600 hover:bg-red-50">Reject</button></div>}
        </div>))}</div>}

      {tab === "listings" && <div className="mt-6 space-y-3">{listings.length === 0 ? <EmptyState title="No listings" message="Listings will appear here for moderation." /> : listings.map((l) => (
        <div key={l._id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
          <div className="min-w-0 flex-1"><p className="font-bold">{l.title}</p><p className="text-xs capitalize text-muted-foreground">{l.status} · {money(l.price)} · {l.category} · {l.location} · 👁 {l.views || 0}{l.isFeatured ? " · FEATURED" : ""}</p></div>
          <button type="button" onClick={() => act(() => setListingStatus(l._id, { status: "approved" }), "Listing approved.")} className="h-9 rounded-full bg-primary px-3 text-sm font-bold text-white">Approve</button>
          <button type="button" onClick={() => act(() => setListingStatus(l._id, { status: "rejected" }), "Listing rejected.")} className="h-9 rounded-full border px-3 text-sm font-bold text-red-600 hover:bg-red-50">Reject</button>
          <button type="button" onClick={() => act(() => setListingStatus(l._id, { isFeatured: !l.isFeatured }), l.isFeatured ? "Unfeatured." : "Featured.")} className="h-9 rounded-full border px-3 text-sm font-bold hover:bg-muted">{l.isFeatured ? "Unfeature" : "Feature"}</button>
        </div>))}</div>}

      {tab === "categories" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <form className="space-y-4 rounded-2xl border bg-card p-5" onSubmit={async (e) => { e.preventDefault(); try { if (editingCat) await updateCategory(editingCat._id, catForm); else await createCategory(catForm); toast("Category saved."); setCatForm({ name: "", description: "", image: "" }); setEditingCat(null); load(); } catch (err) { toast(err instanceof Error ? err.message : "Save failed.", false); } }}>
            <h3 className="font-extrabold">{editingCat ? "Edit category" : "New category"}</h3>
            <input required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="Name" className={inputCls} />
            <input value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} placeholder="Description" className={inputCls} />
            <input value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })} placeholder="Image URL (optional)" className={inputCls} />
            <button className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:bg-[#14532D]">{editingCat ? "Save Changes" : "Create Category"}</button>
            {editingCat && <button type="button" onClick={() => { setEditingCat(null); setCatForm({ name: "", description: "", image: "" }); }} className="w-full text-sm font-bold text-muted-foreground">Cancel edit</button>}
          </form>
          <div className="space-y-2">{categories.map((c) => <div key={c._id} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3"><span className="flex-1 font-bold">{c.name}</span><button type="button" onClick={() => { setEditingCat(c); setCatForm({ name: c.name, description: c.description || "", image: c.image || "" }); }} className="text-sm font-bold text-primary hover:underline">Edit</button><button type="button" onClick={() => act(() => deleteCategory(c._id), "Category deleted.")} className="text-sm font-bold text-red-600 hover:underline">Delete</button></div>)}</div>
        </div>
      )}

      {tab === "orders" && <div className="mt-6 space-y-3">{orders.length === 0 ? <EmptyState title="No orders" message="Orders across the platform will appear here." /> : orders.map((o) => <div key={o._id} className="rounded-2xl border bg-card p-4 text-sm"><p className="font-bold">{o.listingTitle || o.listingId} — {money(o.amount)}</p><p className="capitalize text-muted-foreground">{o.status} · payment: {o.paymentStatus} · {fmtDate(o.createdAt)}</p></div>)}</div>}

      {tab === "transactions" && <div className="mt-6 overflow-x-auto rounded-2xl border bg-card"><table className="w-full text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th></tr></thead><tbody>{payments.map((p, i) => <tr key={String(p._id || i)} className="border-b last:border-0"><td className="px-4 py-2.5 font-mono text-xs">{String(p.transactionId || "—")}</td><td className="px-4 py-2.5 font-mono text-xs">{String(p.orderId || "—").slice(-8)}</td><td className="px-4 py-2.5">{money(Number(p.amount || 0))}</td><td className="px-4 py-2.5">{String(p.method || "stripe")}</td><td className="px-4 py-2.5 capitalize">{String(p.status || "")}</td></tr>)}</tbody></table>{payments.length === 0 && <p className="px-4 py-6 text-sm text-muted-foreground">No transactions yet.</p>}</div>}

      {tab === "reviews" && <div className="mt-6 space-y-2">{reviews.length === 0 ? <EmptyState title="No reviews" message="Moderate abusive reviews here." /> : reviews.map((r) => <div key={r._id} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm"><span className="flex-1"><strong>{r.rating}/5</strong> · {r.comment}</span><button type="button" onClick={() => act(() => deleteReview(r._id), "Review removed.")} className="font-bold text-red-600 hover:underline">Remove</button></div>)}</div>}

      {tab === "subscriptions" && <div className="mt-6 space-y-2">{subs.length === 0 ? <EmptyState title="No subscriptions" message="Premium seller subscriptions will appear here." /> : subs.map((s, i) => <div key={String(s._id || i)} className="rounded-xl border bg-card px-4 py-3 text-sm"><strong className="capitalize">{String(s.planId || "premium")}</strong> · {String(s.status || "")} · user {String(s.userId || "").slice(-8)}{s.currentPeriodEnd ? ` · ends ${fmtDate(s.currentPeriodEnd)}` : ""}</div>)}</div>}
    </div>
  );
}
export default function AdminDashboardPage() { return <Suspense fallback={<Loading />}><AdminContent /></Suspense>; }
