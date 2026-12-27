import Link from "next/link";
import { MapPin, Star, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { API_URL, conditionLabel, money } from "@/lib/api";
import type { Listing } from "@/types";

export function resolveImage(src?: string | null): string | undefined {
  if (!src) return undefined;
  return src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:") ? src : `${API_URL}${src.startsWith("/") ? src : `/${src}`}`;
}
export function listingImage(listing: Listing): string | undefined { return resolveImage((listing.images?.[0] || listing.image) as string | undefined); }

export default function ListingCard({ listing }: { listing: Listing }) {
  const img = listingImage(listing);
  return (
    <article className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md">
      <Link href={`/listings/${listing._id}`} className="block">
        <div className="relative h-48 overflow-hidden bg-muted">
          {img ? <img src={img} alt={listing.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" /> : <div className="grid h-full place-items-center text-muted-foreground"><Tag className="size-10" aria-hidden /></div>}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {listing.condition && <Badge className="bg-[#14532D]/90 text-white hover:bg-[#14532D]/90">{conditionLabel(listing.condition)}</Badge>}
            {(listing.isFeatured || listing.featured) && <Badge className="bg-amber-500 text-[#14532D] hover:bg-amber-500">Featured</Badge>}
          </div>
        </div>
        <div className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-2"><h3 className="font-bold leading-tight">{listing.title}</h3><span className="shrink-0 font-extrabold text-primary">{money(listing.price)}</span></div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {listing.category && <Badge variant="secondary">{listing.category}</Badge>}
            {listing.location && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {listing.location}</span>}
          </div>
          {(listing.sellerName || listing.seller?.name) && <p className="text-xs text-muted-foreground">by <span className="font-semibold text-foreground">{listing.sellerName || listing.seller?.name}</span>{listing.sellerRating ? <span className="ml-1 inline-flex items-center gap-0.5"><Star className="size-3.5 fill-amber-400 text-amber-400" />{listing.sellerRating} ({listing.sellerReviewCount || 0})</span> : null}</p>}
          <span className={buttonVariants({ className: "mt-1 w-full font-bold" })}>View Details</span>
        </div>
      </Link>
    </article>
  );
}
export function ListingSkeleton() { return <div className="h-80 animate-pulse rounded-2xl bg-muted" aria-hidden />; }
