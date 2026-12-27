"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategories } from "@/lib/api";
import type { Category } from "@/types";
import { categoryIcon } from "@/components/categories/categoryIcons";
import EmptyState from "@/components/shared/EmptyState";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    getCategories()
      .then((cats) => { if (live) setCategories(cats); })
      .catch((e) => { if (live) setError(e instanceof Error ? e.message : "Could not load categories."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <h1 className="text-3xl font-extrabold">Categories</h1>
      <p className="mt-1 text-muted-foreground">Browse pre-owned products by category.</p>

      {error ? (
        <div className="mt-8">
          <EmptyState title="Categories unavailable" message={`${error} Once the API and database are configured, categories will appear here.`} />
        </div>
      ) : loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" aria-hidden />)}
        </div>
      ) : categories.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No categories yet" message="Run the backend seed script (npm run seed) after configuring MongoDB to load the initial categories." />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => {
            const Icon = categoryIcon(c.slug || c.name);
            return (
              <Link
                key={c._id || c.name}
                href={`/browse?category=${encodeURIComponent(c.name)}`}
                className="group rounded-2xl border bg-card p-6 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
              >
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                  <Icon className="size-7" />
                </span>
                <span className="mt-3 block font-bold">{c.name}</span>
                {c.description && <span className="mt-1 block text-xs text-muted-foreground">{c.description}</span>}
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary">
                  Browse <ArrowRight className="size-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
