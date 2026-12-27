"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { getCategories, getListings } from "@/lib/api";
import type { Category, Listing, Pagination } from "@/types";
import ListingCard, { ListingSkeleton } from "@/components/listings/ListingCard";
import EmptyState from "@/components/shared/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

const CONDITIONS = [
  { value: "", label: "Any condition" },
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "featured", label: "Featured first" },
  { value: "popular", label: "Most popular" },
  { value: "oldest", label: "Oldest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const selectCls =
  "h-10 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary";

function BrowseContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [condition, setCondition] = useState(searchParams.get("condition") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState<Pagination | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let live = true;
    getListings({
      page,
      limit: 12,
      search: search || undefined,
      category: category || undefined,
      condition: condition || undefined,
      location: location || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort: sort as "newest" | "oldest" | "price-asc" | "price-desc",
    })
      .then((r) => {
        if (!live) return;
        setListings(r.listings);
        setPagination(r.pagination);
      })
      .catch((e) => {
        if (live) setError(e instanceof Error ? e.message : "Could not load listings.");
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [search, category, condition, location, sort, minPrice, maxPrice, page]);

  const resetPage = (fn: () => void) => () => {
    fn();
    setPage(1);
    setError("");
    setLoading(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <h1 className="text-3xl font-extrabold">Browse listings</h1>
      <p className="mt-1 text-muted-foreground">
        Pre-owned products from your community — approved and fairly priced.
      </p>

      {/* Filters */}
      <div className="mt-6 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => resetPage(() => setSearch(e.target.value))()}
            placeholder="Search products…"
            aria-label="Search products"
            className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <select value={category} onChange={(e) => resetPage(() => setCategory(e.target.value))()} className={selectCls} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id || c.name} value={c.name}>{c.name}</option>
          ))}
        </select>
        <select value={condition} onChange={(e) => resetPage(() => setCondition(e.target.value))()} className={selectCls} aria-label="Condition">
          {CONDITIONS.map((c) => (
            <option key={c.value || "all"} value={c.value}>{c.label}</option>
          ))}
        </select>
        <input value={location} onChange={(e) => resetPage(() => setLocation(e.target.value))()} placeholder="Location (e.g. Dhaka)" aria-label="Location" className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary" />
        <select value={sort} onChange={(e) => resetPage(() => setSort(e.target.value))()} className={selectCls} aria-label="Sort by">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <input
            type="number" min="0" value={minPrice}
            onChange={(e) => resetPage(() => setMinPrice(e.target.value))()}
            placeholder="Min ৳" aria-label="Minimum price"
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
          />
          <input
            type="number" min="0" value={maxPrice}
            onChange={(e) => resetPage(() => setMaxPrice(e.target.value))()}
            placeholder="Max ৳" aria-label="Maximum price"
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="mt-8">
        {error ? (
          <EmptyState title="Listings unavailable" message={`${error} Please check that the Express API is running, then refresh.`} />
        ) : loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <ListingSkeleton key={i} />)}
          </div>
        ) : listings.length === 0 ? (
          <EmptyState title="No listings found" message="Nothing matches those filters yet. Try a different search — or be the first to sell here.">
            <Link href="/register" className={buttonVariants({ className: "font-bold" })}>Start Selling</Link>
          </EmptyState>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((l) => <ListingCard key={l._id} listing={l} />)}
            </div>
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button" disabled={page <= 1}
                  onClick={() => { setLoading(true); setPage((p) => Math.max(1, p - 1)); }}
                  className={buttonVariants({ variant: "outline", className: "disabled:pointer-events-none disabled:opacity-50" })}
                >
                  Previous
                </button>
                <span className="text-sm font-semibold text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} listings)
                </span>
                <button
                  type="button" disabled={page >= pagination.totalPages}
                  onClick={() => { setLoading(true); setPage((p) => p + 1); }}
                  className={buttonVariants({ variant: "outline", className: "disabled:pointer-events-none disabled:opacity-50" })}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><div className="h-64 animate-pulse rounded-2xl bg-muted" /></div>}>
      <BrowseContent />
    </Suspense>
  );
}
