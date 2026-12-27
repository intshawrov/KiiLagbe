"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BadgeCheck, Eye, Heart, MapPin, ShieldCheck, ShoppingBag, Star, Tag } from "lucide-react";
import { addWishlist, checkoutListing, conditionLabel, fmtDate, getListingById, getListings, getMe, money, removeWishlist } from "@/lib/api";
import type { Listing } from "@/types";
import ListingCard, { resolveImage } from "@/components/listings/ListingCard";
import EmptyState from "@/components/shared/EmptyState";
import UserAvatar from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "@/lib/theme";
import { useSession } from "@/lib/auth-client";

function ListingDetailsContent() {
  const params = useParams(); const router = useRouter();
  const { data: session } = useSession();
  const id = String(params.id || "");
  const [listing, setListing] = useState<Listing | null>(null);
  const [related, setRelated] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0); const [wishlisted, setWishlisted] = useState(false); const [buying, setBuying] = useState(false);
  const [address, setAddress] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const data = await getListingById(id); if (!live) return; setListing(data);
        const rel = await getListings({ limit: 4, category: data.category || undefined, sort: "newest" }).catch(() => ({ listings: [] }));
        if (live) setRelated(rel.listings.filter((l) => l._id !== data._id));
        if (session?.user) getMe().then((u) => { if ((u.wishlist || []).some((w) => String(w) === String(data._id))) setWishlisted(true); }).catch(() => {});
      } catch (e) {
        if (!live) return;
        if ((e as { status?: number }).status === 404) setNotFound(true); else setError(e instanceof Error ? e.message : "Could not load this listing.");
      } finally { if (live) setLoading(false); }
    })();
    return () => { live = false; };
  }, [id, session]);

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8"><div className="h-96 animate-pulse rounded-2xl bg-muted" /></div>;
  if (notFound) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="Listing not found" message="This listing may have been removed, sold, or is awaiting approval."><Link href="/browse" className={buttonVariants({ className: "font-bold" })}>Browse Listings</Link></EmptyState></div>;
  if (error || !listing) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="Could not load this listing" message={error || "Please try again later."}><Link href="/browse" className={buttonVariants({ className: "font-bold" })}>Browse Listings</Link></EmptyState></div>;

  const images = (listing.images?.length ? listing.images : listing.image ? [listing.image] : []).map((s) => resolveImage(s)).filter(Boolean) as string[];
  const sellerName = listing.sellerName || listing.seller?.name || "KiiLagbe Seller";
  const mainImage = images[activeImage];

  async function buyNow() {
    if (!session?.user) { toast("Please login to buy this item.", false); router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`); return; }
    setBuying(true);
    try {
      const r = await checkoutListing(listing!._id, address || undefined);
      if (r.url) { window.location.href = r.url; return; }
      toast(r.message || "Order created. Payment is not configured yet — find it in your orders.");
      router.push("/dashboard/user?tab=orders");
    } catch (e) { toast(e instanceof Error ? e.message : "Checkout failed.", false); } finally { setBuying(false); }
  }
  async function toggleWishlist() {
    if (!session?.user) { toast("Please login to save listings.", false); router.push("/login"); return; }
    try { if (wishlisted) { await removeWishlist(listing!._id); setWishlisted(false); toast("Removed from wishlist."); } else { await addWishlist(listing!._id); setWishlisted(true); toast("Saved to wishlist."); } }
    catch (e) { toast(e instanceof Error ? e.message : "Wishlist failed.", false); }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Link href="/browse" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"><ArrowLeft className="size-4" /> Back to listings</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="grid h-96 place-items-center overflow-hidden rounded-2xl border bg-muted">
            {mainImage ? <img src={mainImage} alt={listing.title} className="h-full w-full object-cover" /> : <Tag className="size-16 text-muted-foreground" aria-hidden />}
          </div>
          {images.length > 1 && <div className="mt-3 flex gap-3">{images.map((src, i) => <button key={src + i} type="button" onClick={() => setActiveImage(i)} aria-label={`View photo ${i + 1}`} className={`h-20 w-24 overflow-hidden rounded-xl border-2 ${i === activeImage ? "border-primary" : "border-transparent"}`}><img src={src} alt="" className="h-full w-full object-cover" /></button>)}</div>}
          <div className="mt-8 rounded-2xl border bg-card p-6"><h2 className="text-lg font-extrabold">Description</h2><p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{listing.description || "No description provided."}</p></div>
        </div>
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap gap-2">{listing.category && <Badge variant="secondary">{listing.category}</Badge>}{listing.condition && <Badge>{conditionLabel(listing.condition)}</Badge>}{(listing.isFeatured || listing.featured) && <Badge className="bg-amber-500 text-[#14532D]">Featured</Badge>}</div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight">{listing.title}</h1>
            <p className="mt-2 text-3xl font-extrabold text-primary">{money(listing.price)}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {listing.location && <span className="inline-flex items-center gap-1"><MapPin className="size-4" /> {listing.location}</span>}
              <span>Listed {fmtDate(listing.createdAt)}</span>
              <span className="inline-flex items-center gap-1"><Eye className="size-4" /> {listing.views || 0} views</span>
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Seller</h2>
            <div className="mt-3 flex items-center gap-3">
              <UserAvatar image={resolveImage(listing.seller?.image) || null} name={sellerName} className="size-12" textClassName="text-lg" />
              <div><p className="flex items-center gap-1.5 font-bold">{sellerName} <BadgeCheck className="size-4 text-primary" aria-label="Verified seller" /></p>
              <p className="text-sm text-muted-foreground">{listing.seller?.businessName || "Community seller"}{listing.sellerRating ? <span className="ml-1 inline-flex items-center gap-0.5"><Star className="size-3.5 fill-amber-400 text-amber-400" />{listing.sellerRating} ({listing.sellerReviewCount || 0} reviews)</span> : " · New seller"}</p></div>
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" /> This seller was verified by KiiLagbe. Pay through KiiLagbe checkout so your order is protected and tracked.</p>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">Delivery address (optional)</span><input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, road, area, city" className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary" /></label>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button type="button" disabled={buying} onClick={buyNow} className={buttonVariants({ className: "h-11 flex-1 font-bold disabled:pointer-events-none disabled:opacity-60" })}><ShoppingBag className="mr-1.5 size-4" /> {buying ? "Processing…" : "Buy Now"}</button>
              <button type="button" onClick={toggleWishlist} aria-pressed={wishlisted} className={buttonVariants({ variant: wishlisted ? "default" : "outline", className: "h-11 flex-1 font-bold" })}><Heart className={`mr-1.5 size-4 ${wishlisted ? "fill-current" : ""}`} /> {wishlisted ? "Wishlisted" : "Add to Wishlist"}</button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Secure checkout via Stripe. Your order is confirmed by payment webhook and tracked in your dashboard.</p>
          </div>
        </div>
      </div>
      {related.length > 0 && <section className="mt-14"><h2 className="text-2xl font-extrabold">Related products</h2><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((l) => <ListingCard key={l._id} listing={l} />)}</div></section>}
    </div>
  );
}
export default function ListingDetailsPage() { return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 lg:px-8"><div className="h-96 animate-pulse rounded-2xl bg-muted" /></div>}><ListingDetailsContent /></Suspense>; }
