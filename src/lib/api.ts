/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Category, Listing, ListingFilters, Pagination, AppUser, Order, Review, NotificationItem, SellerApplication, Subscription } from "@/types";

const envApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
export const API_URL = envApiUrl || "https://kii-lagbe-server.vercel.app";
export type ApiError = Error & { status?: number; code?: string };

/** All backend calls go through Express. No Next.js API routes / server actions. */
export async function apiFetch<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const isForm = opts.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      ...opts,
      headers: { ...(isForm ? {} : { "Content-Type": "application/json" }), ...(opts.headers || {}) },
    });
  } catch {
    const e = new Error(`Could not reach the KiiLagbe API at ${API_URL}. Is the Express server running?`) as ApiError;
    e.code = "NETWORK_ERROR"; throw e;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const e = new Error(data.message || `Request failed (${res.status})`) as ApiError;
    e.status = res.status; e.code = data.code; throw e;
  }
  return data as T;
}
const unwrap = (d: any) => d?.data ?? d;

export async function getCategories(): Promise<Category[]> { const d = unwrap(await apiFetch("/api/categories")); return d.categories ?? []; }
export async function getListings(filters: ListingFilters = {}): Promise<{ listings: Listing[]; pagination?: Pagination }> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v !== undefined && v !== "" && v !== null) params.set(k, String(v)); });
  const qs = params.toString();
  const d = unwrap(await apiFetch(`/api/listings${qs ? `?${qs}` : ""}`));
  return { listings: d.listings ?? [], pagination: d.pagination };
}
export async function getListingById(id: string): Promise<Listing> { const d = unwrap(await apiFetch(`/api/listings/${encodeURIComponent(id)}`)); return d.listing; }

/* users / profile */
export async function getMe(): Promise<AppUser> { return unwrap(await apiFetch("/api/users/me")).user; }
export async function updateMe(patch: Record<string, unknown>): Promise<AppUser> { return unwrap(await apiFetch("/api/users/me", { method: "PATCH", body: JSON.stringify(patch) })).user; }
export async function getWishlist(): Promise<Listing[]> { return unwrap(await apiFetch("/api/users/me/wishlist")).listings ?? []; }
export async function addWishlist(id: string) { return apiFetch(`/api/users/me/wishlist/${id}`, { method: "POST" }); }
export async function removeWishlist(id: string) { return apiFetch(`/api/users/me/wishlist/${id}`, { method: "DELETE" }); }

/* seller applications */
export async function applySeller(form: FormData): Promise<SellerApplication> { return unwrap(await apiFetch("/api/seller-applications", { method: "POST", body: form })).application; }
export async function getMyApplication(): Promise<SellerApplication | null> { const d = unwrap(await apiFetch("/api/seller-applications/mine")); return d.application ?? null; }

/* listings (seller/admin) */
export async function getMyListings(params: Record<string, string> = {}): Promise<{ listings: Listing[]; pagination?: Pagination }> {
  const qs = new URLSearchParams(params).toString(); const d = unwrap(await apiFetch(`/api/listings/seller/mine${qs ? `?${qs}` : ""}`)); return { listings: d.listings ?? [], pagination: d.pagination };
}
export async function createListing(form: FormData): Promise<Listing> { return unwrap(await apiFetch("/api/listings", { method: "POST", body: form })).listing; }
export async function updateListing(id: string, form: FormData): Promise<Listing> { return unwrap(await apiFetch(`/api/listings/${id}`, { method: "PATCH", body: form })).listing; }
export async function deleteListing(id: string) { return apiFetch(`/api/listings/${id}`, { method: "DELETE" }); }
export async function setListingStatus(id: string, body: Record<string, unknown>): Promise<Listing> { return unwrap(await apiFetch(`/api/listings/${id}/status`, { method: "PATCH", body: JSON.stringify(body) })).listing; }

/* orders & payments */
export async function checkoutListing(listingId: string, shippingAddress?: string): Promise<{ order: Order; url?: string; configured: boolean; message?: string }> {
  return unwrap(await apiFetch("/api/orders/checkout", { method: "POST", body: JSON.stringify({ listingId, shippingAddress }) }));
}
export async function getMyOrders(): Promise<Order[]> { return unwrap(await apiFetch("/api/orders/mine?limit=50")).orders ?? []; }
export async function getMySales(): Promise<Order[]> { return unwrap(await apiFetch("/api/orders/sales?limit=50")).orders ?? []; }
export async function getOrder(id: string): Promise<Order> { return unwrap(await apiFetch(`/api/orders/${id}`)).order; }
export async function updateOrderStatus(id: string, status: string): Promise<Order> { return unwrap(await apiFetch(`/api/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) })).order; }
export async function verifyCheckoutSession(orderId: string, sessionId?: string): Promise<Order> { return unwrap(await apiFetch(`/api/orders/${orderId}/verify-session`, { method: "POST", body: JSON.stringify({ sessionId }) })).order; }

/* reviews / notifications / subscriptions */
export async function submitReview(body: { orderId: string; rating: number; comment?: string }): Promise<Review> { return unwrap(await apiFetch("/api/reviews", { method: "POST", body: JSON.stringify(body) })).review; }
export async function getMyReviews(): Promise<Review[]> { return unwrap(await apiFetch("/api/reviews/mine")).reviews ?? []; }
export async function getSellerReviews(sellerId: string): Promise<Review[]> { return unwrap(await apiFetch(`/api/reviews/seller/${sellerId}`)).reviews ?? []; }
export async function getNotifications(): Promise<{ notifications: NotificationItem[]; unreadCount: number }> { const d = unwrap(await apiFetch("/api/notifications")); return { notifications: d.notifications ?? [], unreadCount: d.unreadCount ?? 0 }; }
export async function markNotificationRead(id: string) { return apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" }); }
export async function markAllRead() { return apiFetch("/api/notifications/read-all", { method: "PATCH" }); }
export async function getMySubscription(): Promise<{ subscription: Subscription; isPremium: boolean; premium: boolean; subscriptionStatus: string }> { return unwrap(await apiFetch("/api/subscriptions/me")); }
export async function verifySubscriptionSession(sessionId: string): Promise<{ subscription: Subscription; isPremium: boolean; premium: boolean; subscriptionStatus: string }> { return unwrap(await apiFetch("/api/subscriptions/verify-session", { method: "POST", body: JSON.stringify({ sessionId }) })); }
export async function getPlans() { return unwrap(await apiFetch("/api/subscriptions/plans")); }
export async function subscriptionCheckout(): Promise<{ url?: string; message?: string }> { return unwrap(await apiFetch("/api/subscriptions/checkout", { method: "POST", body: "{}" })); }
export async function cancelSubscription() { return unwrap(await apiFetch("/api/subscriptions/cancel", { method: "POST", body: "{}" })); }

/* analytics + admin */
export async function getBuyerAnalytics(): Promise<any> { return unwrap(await apiFetch("/api/analytics/buyer/overview")); }
export async function getSellerAnalytics(): Promise<any> { return unwrap(await apiFetch("/api/analytics/seller/overview")); }
export async function getAdminAnalytics(): Promise<any> { return unwrap(await apiFetch("/api/analytics/admin/overview")); }
export async function getAdminUsers(params: Record<string, string> = {}): Promise<any> { const qs = new URLSearchParams(params).toString(); return unwrap(await apiFetch(`/api/users${qs ? `?${qs}` : ""}`)); }
export async function banUser(id: string, isBanned: boolean) { return unwrap(await apiFetch(`/api/users/${id}/ban`, { method: "PATCH", body: JSON.stringify({ isBanned }) })); }
export async function setUserRole(id: string, role: string) { return unwrap(await apiFetch(`/api/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) })); }
export async function getAdminListings(params: Record<string, string> = {}): Promise<any> { const qs = new URLSearchParams(params).toString(); return unwrap(await apiFetch(`/api/listings/admin/all${qs ? `?${qs}` : ""}`)); }
export async function getAdminOrders(params: Record<string, string> = {}): Promise<any> { const qs = new URLSearchParams(params).toString(); return unwrap(await apiFetch(`/api/orders${qs ? `?${qs}` : ""}`)); }
export async function getAdminPayments(params: Record<string, string> = {}): Promise<any> { const qs = new URLSearchParams(params).toString(); return unwrap(await apiFetch(`/api/payments${qs ? `?${qs}` : ""}`)); }
export async function getSellerApplications(status?: string): Promise<any> { return unwrap(await apiFetch(`/api/seller-applications${status ? `?status=${status}` : ""}`)); }
export async function reviewSellerApplication(id: string, status: string) { return unwrap(await apiFetch(`/api/seller-applications/${id}`, { method: "PATCH", body: JSON.stringify({ status }) })); }
export async function getAdminReviews(search?: string): Promise<any> { return unwrap(await apiFetch(`/api/reviews${search ? `?search=${encodeURIComponent(search)}` : ""}`)); }
export async function deleteReview(id: string) { return apiFetch(`/api/reviews/${id}`, { method: "DELETE" }); }
export async function getAdminSubscriptions(status?: string): Promise<any> { return unwrap(await apiFetch(`/api/subscriptions${status ? `?status=${status}` : ""}`)); }
export async function createCategory(body: Record<string, unknown>) { return unwrap(await apiFetch("/api/categories", { method: "POST", body: JSON.stringify(body) })); }
export async function updateCategory(id: string, body: Record<string, unknown>) { return unwrap(await apiFetch(`/api/categories/${id}`, { method: "PATCH", body: JSON.stringify(body) })); }
export async function deleteCategory(id: string) { return apiFetch(`/api/categories/${id}`, { method: "DELETE" }); }

/* assistant */
export interface AssistantMessage { role: "user" | "assistant"; content: string; listings?: Listing[]; notice?: string | null; ts?: number; }
export async function chatAssistant(message: string, history: AssistantMessage[]): Promise<{ reply: string; listings: Listing[]; configured: boolean; notice?: string | null }> {
  return unwrap(await apiFetch("/api/chatbot/message", { method: "POST", body: JSON.stringify({ message, history }) }));
}

export const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-IN")}`;
export const fmtDate = (d: any) => d ? new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "—";
export const CONDITION_OPTIONS = [ { value: "new", label: "New" }, { value: "like-new", label: "Like New" }, { value: "used", label: "Used" }, { value: "refurbished", label: "Refurbished" } ];
export const conditionLabel = (c?: string) => CONDITION_OPTIONS.find((o) => o.value === c)?.label || c || "";
export const dashboardPathFor = (role?: string) => role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/user";
