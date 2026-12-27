"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, MapPin, MessageCircle, ShieldCheck, ShoppingBag, Tag } from "lucide-react";
import { fmtDate, getListingById, money } from "@/lib/api";
import type { Listing } from "@/types";
import { listingImage } from "@/components/listings/ListingCard";
import EmptyState from "@/components/shared/EmptyState";
import UserAvatar from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "@/lib/theme";

function ListingDetailsContent() {
  const params = useParams();
  const id = String(params.id || "");
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const data = await getListingById(id);
        if (!live) return;
        setListing(data);
      } catch (e) {
        if (!live) return;
        const status = (e as { status?: number }).status;
        if (status === 404) setNotFound(true);
        else setError(e instanceof Error ? e.message : "Could not load this listing.");
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Listing not found" message="This listing may have been removed, sold, or is awaiting approval.">
          <Link href="/browse" className={buttonVariants({ className: "font-bold" })}>Browse Listings</Link>
        </EmptyState>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Could not load this listing" message={error || "Please try again later."}>
          <Link href="/browse" className={buttonVariants({ className: "font-bold" })}>Browse Listings</Link>
        </EmptyState>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : listing.image ? [listing.image] : [];
  const sellerName = listing.sellerName || listing.seller?.name || "Kiilagbe Seller";
  const sellerImage = listing.seller?.image ?? null;
  const mainImage = images[activeImage] || listingImage(listing);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Link href="/browse" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
        <ArrowLeft className="size-4" /> Back to listings
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Gallery */}
        <div>
          <div className="grid h-96 place-items-center overflow-hidden rounded-2xl border bg-muted">
            {mainImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mainImage} alt={listing.title} className="h-full w-full object-cover" />
            ) : (
              <Tag className="size-16 text-muted-foreground" aria-hidden />
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`View photo ${i + 1}`}
                  className={`h-20 w-24 overflow-hidden rounded-xl border-2 ${i === activeImage ? "border-primary" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-8 rounded-2xl border bg-card p-6">
            <h2 className="text-lg font-extrabold">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {listing.description || "No description provided for this listing yet."}
            </p>
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap gap-2">
              {listing.category && <Badge variant="secondary">{listing.category}</Badge>}
              {listing.condition && <Badge>{listing.condition}</Badge>}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight">{listing.title}</h1>
            <p className="mt-2 text-3xl font-extrabold text-primary">{money(listing.price)}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {listing.location && (
                <span className="inline-flex items-center gap-1"><MapPin className="size-4" /> {listing.location}</span>
              )}
              <span>Listed {fmtDate(listing.createdAt)}</span>
            </div>
          </div>

          {/* Seller */}
          <div className="rounded-2xl border bg-card p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Seller</h2>
            <div className="mt-3 flex items-center gap-3">
              <UserAvatar image={sellerImage} name={sellerName} className="size-12" textClassName="text-lg" />
              <div>
                <p className="flex items-center gap-1.5 font-bold">
                  {sellerName} <BadgeCheck className="size-4 text-primary" aria-label="Community seller" />
                </p>
                <p className="text-sm text-muted-foreground">Community member · joined via Kiilagbe</p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              Meet in a safe public place and inspect the item before paying. Full seller verification arrives in a later phase.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => toast("Seller messaging is coming in a later phase.")}
              className={buttonVariants({ className: "h-11 flex-1 font-bold" })}
            >
              <MessageCircle className="size-4" /> Contact Seller
            </button>
            <button
              type="button"
              onClick={() => toast("Purchasing is coming in a later phase — no payment is taken here yet.")}
              className={buttonVariants({ variant: "outline", className: "h-11 flex-1 font-bold" })}
            >
              <ShoppingBag className="size-4" /> Buy Now
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Phase 1 foundation: buying, messaging, and payments are not active yet.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ListingDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl bg-muted" />
        </div>
      }
    >
      <ListingDetailsContent />
    </Suspense>
  );
}
