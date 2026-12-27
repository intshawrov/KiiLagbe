/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Category, Listing, ListingFilters, Pagination } from "@/types";

const envApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
export const API_URL = envApiUrl || "http://localhost:5000";

export type ApiError = Error & { status?: number; code?: string };

/** All backend calls go through Express. No Next.js API routes / server actions. */
export async function apiFetch<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const isForm = opts.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      ...opts,
      headers: {
        ...(isForm ? {} : { "Content-Type": "application/json" }),
        ...(opts.headers || {}),
      },
    });
  } catch {
    const e = new Error(
      `Could not reach the Kiilagbe API at ${API_URL}. Is the Express server running?`
    ) as ApiError;
    e.code = "NETWORK_ERROR";
    throw e;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const e = new Error(data.message || `Request failed (${res.status})`) as ApiError;
    e.status = res.status;
    e.code = data.code;
    throw e;
  }
  return data as T;
}

export async function getCategories(): Promise<Category[]> {
  const data = await apiFetch("/api/categories");
  return data.data?.categories ?? data.categories ?? [];
}

export async function getListings(
  filters: ListingFilters = {}
): Promise<{ listings: Listing[]; pagination?: Pagination }> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) params.set(key, String(value));
  });
  const qs = params.toString();
  const data = await apiFetch(`/api/listings${qs ? `?${qs}` : ""}`);
  return {
    listings: data.data?.listings ?? data.listings ?? [],
    pagination: data.data?.pagination ?? data.pagination,
  };
}

export async function getListingById(id: string): Promise<Listing> {
  const data = await apiFetch(`/api/listings/${encodeURIComponent(id)}`);
  return data.data?.listing ?? data.listing;
}

/** Prices are stored as plain BDT numbers. */
export const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-IN")}`;

export const fmtDate = (d: any) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
