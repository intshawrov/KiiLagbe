"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Star, Store } from "lucide-react";
import { applySeller, getBuyerAnalytics, getMe, getMyApplication, getMyOrders, getMyReviews, getWishlist, removeWishlist, submitReview, updateMe, updateOrderStatus, money } from "@/lib/api";
import type { AppUser, Listing, Order, Review } from "@/types";
import ListingCard from "@/components/listings/ListingCard";
import EmptyState from "@/components/shared/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "@/lib/theme";
import { ErrorBox, Loading, OrderCard, StatCard, inputCls } from "@/components/dashboard/ui";

const TABS = ["overview", "orders", "wishlist", "reviews", "seller", "profile"] as const;

function ReviewForm({ order, onDone }: { order: Order; onDone: () => void }) {
  const [rating, setRating] = useState(5); const [comment, setComment] = useState(""); const [busy, setBusy] = useState(false);
  return (
    <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await submitReview({ orderId: order._id, rating, comment }); toast("Thanks! Review submitted."); onDone(); } catch (err) { toast(err instanceof Error ? err.message : "Could not submit review.", false); } finally { setBusy(false); } }} className="flex flex-wrap items-center gap-2">
      <span className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} star`} onClick={() => setRating(n)}><Star className={`size-5 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} /></button>)}</span>
      <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a short review…" className="h-9 min-w-48 flex-1 rounded-lg border px-3 text-sm outline-none focus:border-primary" />
      <button disabled={busy} className="h-9 rounded-full bg-primary px-4 text-sm font-bold text-white hover:bg-[#14532D] disabled:opacity-60">{busy ? "Saving…" : "Leave Review"}</button>
    </form>
  );
}

function UserContent() {
  const searchParams = useSearchParams(); const router = useRouter();
  const tab = (TABS.includes(searchParams.get("tab") as never) ? searchParams.get("tab") : "overview") as string;
  const [me, setMe] = useState<AppUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]); const [wish, setWish] = useState<Listing[]>([]); const [reviews, setReviews] = useState<Review[]>([]);
  const [analytics, setAnalytics] = useState<{ totalOrders?: number; totalSpent?: number; wishlistCount?: number } | null>(null);
  const [appStatus, setAppStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [profile, setProfile] = useState({ name: "", phone: "", address: "", image: "" });
  const [biz, setBiz] = useState({ businessName: "", businessDescription: "" }); const [docFile, setDocFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    setError((e) => (e ? "" : e));
    try {
      const [u, o, w, r, a, app] = await Promise.all([getMe(), getMyOrders(), getWishlist(), getMyReviews(), getBuyerAnalytics().catch(() => null), getMyApplication().catch(() => null)]);
      setMe(u); setOrders(o); setWish(w); setReviews(r); setAnalytics(a); setAppStatus(app?.status || null);
      setProfile({ name: u.name || "", phone: u.phone || "", address: u.address || "", image: u.profileImage || u.image || "" });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load your dashboard."); }
    finally { setLoading(false); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
  useEffect(() => { load(); }, [load]);

  const setTab = (t: string) => router.push(`/dashboard/user?tab=${t}`);
  if (loading) return <Loading text="Loading your KiiLagbe dashboard…" />;
  if (error) return <ErrorBox message={error} />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">Hello, {me?.name}</h1><p className="text-sm text-muted-foreground">Buyer dashboard · {me?.role}{me?.sellerStatus && me.role === "seller" ? ` · seller: ${me.sellerStatus}` : ""}</p></div>
        <Link href="/browse" className={buttonVariants({ className: "font-bold" })}>Browse Listings</Link>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${tab === t ? "bg-primary text-white" : "border bg-card hover:bg-muted"}`}>{t === "seller" ? "Become a Seller" : t}</button>)}
      </div>

      {tab === "overview" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total orders" value={String(analytics?.totalOrders ?? orders.length)} />
            <StatCard label="Total spent" value={money(analytics?.totalSpent ?? orders.filter((o) => o.paymentStatus === "paid").reduce((a, o) => a + o.amount, 0))} />
            <StatCard label="Wishlist items" value={String(analytics?.wishlistCount ?? wish.length)} />
            <StatCard label="Reviews given" value={String(reviews.length)} />
          </div>
          <section><h2 className="mb-3 font-extrabold">Recent orders</h2>{orders.length === 0 ? <EmptyState title="No orders yet" message="When you buy something, it will appear here." /> : <div className="space-y-3">{orders.slice(0, 3).map((o) => <OrderCard key={o._id} order={o} />)}</div>}</section>
          <section><h2 className="mb-3 font-extrabold">Recent reviews</h2>{reviews.length === 0 ? <p className="text-sm text-muted-foreground">No reviews yet — complete an order and share your experience.</p> : reviews.slice(0, 3).map((r) => <p key={r._id} className="rounded-xl border bg-card px-4 py-3 text-sm"><Star className="mr-1 inline size-4 fill-amber-400 text-amber-400" />{r.rating}/5 · {r.comment}</p>)}</section>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-6 space-y-3">
          {orders.length === 0 ? <EmptyState title="No orders yet" message="Browse approved listings and click Buy Now to place your first order." /> : orders.map((o) => (
            <OrderCard key={o._id} order={o} actions={
              <>
                {o.status === "shipped" && <button type="button" onClick={async () => { await updateOrderStatus(o._id, "delivered"); toast("Delivery confirmed."); load(); }} className="h-9 rounded-full bg-primary px-4 text-sm font-bold text-white hover:bg-[#14532D]">Mark as Delivered</button>}
                {o.status === "delivered" && !o.review && <ReviewForm order={o} onDone={load} />}
                {o.status === "delivered" && o.review && <span className="text-sm text-muted-foreground">Reviewed ✓</span>}
                {["pending", "confirmed"].includes(o.status) && <button type="button" onClick={async () => { await updateOrderStatus(o._id, "cancelled"); toast("Order cancelled."); load(); }} className="h-9 rounded-full border px-4 text-sm font-bold text-red-600 hover:bg-red-50">Cancel Order</button>}
                {o.paymentStatus === "paid" && <a href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/payments/${o._id}/receipt`} target="_blank" rel="noreferrer" className="h-9 rounded-full border px-4 py-2 text-sm font-bold hover:bg-muted">Download Receipt</a>}
                <span className="text-xs text-muted-foreground">Status: {o.status} · {o.paymentStatus}</span>
              </>
            } />
          ))}
        </div>
      )}

      {tab === "wishlist" && (
        <div className="mt-6">{wish.length === 0 ? <EmptyState title="Wishlist is empty" message="Tap the heart on any listing to save it here." /> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{wish.map((l) => <div key={l._id}><ListingCard listing={l} /><button type="button" onClick={async () => { await removeWishlist(l._id); toast("Removed from wishlist."); load(); }} className="mt-2 text-sm font-bold text-red-600 hover:underline">Remove</button></div>)}</div>}</div>
      )}

      {tab === "reviews" && (
        <div className="mt-6 space-y-3">{reviews.length === 0 ? <EmptyState title="No reviews yet" message="Reviews you leave after delivery will show up here." /> : reviews.map((r) => <div key={r._id} className="rounded-2xl border bg-card p-4"><span className="flex gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-4 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />)}</span><p className="mt-2 text-sm">{r.comment || "No comment"}</p></div>)}</div>
      )}

      {tab === "seller" && (
        <div className="mt-6 max-w-xl rounded-2xl border bg-card p-6">
          <h2 className="flex items-center gap-2 font-extrabold"><Store className="size-5 text-primary" /> Become a seller</h2>
          {me?.role === "seller" && me.sellerStatus === "approved" ? <p className="mt-3 text-sm text-muted-foreground">You are already an approved seller. <Link className="font-bold text-primary hover:underline" href="/dashboard/seller">Open seller dashboard</Link></p>
            : appStatus ? <p className="mt-3 rounded-xl bg-accent px-4 py-3 text-sm">Your latest application status: <strong>{appStatus}</strong>. {appStatus === "pending" ? "An admin will review it soon." : "You can submit a new application below."}</p> : null}
          <form className="mt-4 space-y-4" onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(); fd.set("businessName", biz.businessName); fd.set("businessDescription", biz.businessDescription); if (docFile) fd.set("document", docFile); try { await applySeller(fd); toast("Seller application submitted!"); load(); } catch (err) { toast(err instanceof Error ? err.message : "Could not submit application.", false); } }}>
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">Business name *</span><input required value={biz.businessName} onChange={(e) => setBiz({ ...biz, businessName: e.target.value })} className={inputCls} placeholder="Your shop / store name" /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">Business description</span><textarea value={biz.businessDescription} onChange={(e) => setBiz({ ...biz, businessDescription: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" rows={3} /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">NID / document (image or PDF)</span><input type="file" accept="image/*,.pdf" onChange={(e) => setDocFile(e.target.files?.[0] || null)} className="text-sm" /></label>
            <button className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:bg-[#14532D]">Submit Application</button>
          </form>
        </div>
      )}

      {tab === "profile" && (
        <form className="mt-6 max-w-xl space-y-4 rounded-2xl border bg-card p-6" onSubmit={async (e) => { e.preventDefault(); try { const u = await updateMe(profile); setMe(u); toast("Profile updated."); } catch (err) { toast(err instanceof Error ? err.message : "Update failed.", false); } }}>
          <h2 className="font-extrabold">Profile settings</h2>
          <p className="text-sm text-muted-foreground">{me?.email} · role: {me?.role}</p>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Name</span><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={inputCls} /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Phone</span><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className={inputCls} /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Address</span><input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className={inputCls} /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Profile image URL</span><input value={profile.image} onChange={(e) => setProfile({ ...profile, image: e.target.value })} className={inputCls} /></label>
          <button className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:bg-[#14532D]">Save Profile</button>
        </form>
      )}
    </div>
  );
}
export default function UserDashboardPage() { return <Suspense fallback={<Loading />}><UserContent /></Suspense>; }
