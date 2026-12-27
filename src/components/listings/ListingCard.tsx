import Link from "next/link";
import { MapPin, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { money } from "@/lib/api";
import type { Listing } from "@/types";

export function listingImage(listing: Listing): string | undefined {
  return listing.images?.[0] || listing.image || undefined;
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const img = listingImage(listing);
  return (
    <article className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md">
      <Link href={`/listings/${listing._id}`} className="block">
        <div className="relative h-48 overflow-hidden bg-muted">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img}
              alt={listing.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="grid h-full place-items-center text-muted-foreground">
              <Tag className="size-10" aria-hidden />
            </div>
          )}
          {listing.condition && (
            <Badge className="absolute left-3 top-3 bg-[#242424]/85 text-white hover:bg-[#242424]/85">
              {listing.condition}
            </Badge>
          )}
        </div>
        <div className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold leading-tight">{listing.title}</h3>
            <span className="shrink-0 font-extrabold text-primary">{money(listing.price)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {listing.category && <Badge variant="secondary">{listing.category}</Badge>}
            {listing.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {listing.location}
              </span>
            )}
          </div>
          <span className={buttonVariants({ className: "mt-1 w-full font-bold" })}>View Details</span>
        </div>
      </Link>
    </article>
  );
}

export function ListingSkeleton() {
  return <div className="h-80 animate-pulse rounded-2xl bg-muted" aria-hidden />;
}
