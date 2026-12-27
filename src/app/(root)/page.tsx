"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategories, getListings } from "@/lib/api";
import type { Category, Listing } from "@/types";
import ListingCard, { ListingSkeleton } from "@/components/listings/ListingCard";
import EmptyState from "@/components/shared/EmptyState";
import { categoryIcon } from "@/components/categories/categoryIcons";
import { AssistantCta, CtaSection, Hero, HowItWorks, Testimonials, WhyChoose } from "@/components/home/HomeSections";
import { buttonVariants } from "@/components/ui/button";

function ListingSection({
  title,
  href,
  listings,
  loading,
  error,
}: {
  title: string;
  href: string;
  listings: Listing[];
  loading: boolean;
  error: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <Link href={href} className="shrink-0 text-sm font-bold text-primary hover:underline">
          View all →
        </Link>
      </div>
      {error ? (
        <div className="mt-6">
          <EmptyState
            title="Listings unavailable"
            message={`${error} Once the API is running, approved listings will appear here automatically.`}
          />
        </div>
      ) : loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ListingSkeleton key={i} />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No listings yet"
            message="There are no approved listings to show right now. Be the first to sell something pre-loved!"
          >
            <Link href="/register" className={buttonVariants({ className: "font-bold" })}>
              Start Selling
            </Link>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((l) => (
            <ListingCard key={l._id} listing={l} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [recent, setRecent] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const [cats, feat, rec] = await Promise.all([
          getCategories().catch(() => [] as Category[]),
          getListings({ limit: 8, sort: "featured" }),
          getListings({ limit: 4, sort: "newest" }),
        ]);
        if (!live) return;
        setCategories(cats);
        setFeatured(feat.listings.slice(0, 8));
        setRecent(rec.listings.slice(0, 4));
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Could not load listings.");
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  return (
    <div>
      <Hero />

      {/* Popular categories — from the backend */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Popular categories</h2>
            <p className="mt-1 text-sm text-muted-foreground">Find exactly what you need, pre-owned and fairly priced.</p>
          </div>
          <Link href="/categories" className="shrink-0 text-sm font-bold text-primary hover:underline">
            All categories →
          </Link>
        </div>
        {loading ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" aria-hidden />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="Categories not available yet"
              message="Connect the Bechedaw API and run the seed script (npm run seed) to load categories."
            />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => {
              const Icon = categoryIcon(c.slug || c.name);
              return (
                <Link
                  key={c._id || c.name}
                  href={`/browse?category=${encodeURIComponent(c.name)}`}
                  className="group rounded-2xl border bg-card p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                >
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                    <Icon className="size-6" />
                  </span>
                  <span className="mt-3 block text-sm font-bold">{c.name}</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <ListingSection title="Featured listings" href="/browse" listings={featured} loading={loading} error={error} />

      <HowItWorks />

      <ListingSection title="Recently added" href="/browse?sort=newest" listings={recent} loading={loading} error={error} />

      <WhyChoose />
      <Testimonials />
      <div className="pt-10"><AssistantCta /></div>
      <CtaSection />

      <div className="px-4 pb-4 text-center">
        <Link href="/browse" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
          Browse all listings <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
