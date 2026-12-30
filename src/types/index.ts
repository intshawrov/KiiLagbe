export type Role = "admin" | "user" | "seller";
export interface Category { _id: string; name: string; slug?: string; description?: string; image?: string | null; icon?: string; isActive?: boolean; createdAt?: string; updatedAt?: string; }
export interface SellerInfo { name?: string; image?: string | null; businessName?: string | null; }
export interface Listing {
  _id: string; title: string; slug?: string; description?: string; price: number;
  condition?: "new" | "like-new" | "used" | "refurbished" | string;
  category?: string; categoryId?: string; location?: string; images?: string[]; image?: string | null;
  sellerId?: string; sellerName?: string; seller?: SellerInfo; sellerRating?: number | null; sellerReviewCount?: number;
  status?: string; isFeatured?: boolean; featured?: boolean; views?: number; createdAt?: string; updatedAt?: string;
}
export interface Pagination { page: number; limit: number; total: number; totalPages: number; }
export interface ListingFilters { page?: number; limit?: number; search?: string; category?: string; categoryId?: string; condition?: string; location?: string; minPrice?: number; maxPrice?: number; featured?: string; sort?: "newest" | "oldest" | "price-asc" | "price-desc" | "popular" | "featured" | string; }
export interface AppUser {
  _id: string; id?: string; name: string; email: string; image?: string | null; profileImage?: string | null;
  role: Role; sellerStatus?: string; phone?: string | null; address?: string | null;
  businessName?: string | null; businessDescription?: string | null; isBanned?: boolean; wishlist?: string[]; createdAt?: string;
  premium?: boolean; subscriptionStatus?: string; stripeCustomerId?: string | null; stripeSubscriptionId?: string | null; premiumActivatedAt?: string | null;
}
export interface Order {
  _id: string; buyerId?: string; sellerId?: string; listingId?: string; listingTitle?: string; listingImage?: string | null;
  amount: number; status: string; paymentStatus: string; shippingAddress?: string; transactionId?: string | null;
  sellerName?: string; createdAt?: string; updatedAt?: string;
  buyer?: { name?: string; email?: string; phone?: string } | null; seller?: { name?: string; email?: string; businessName?: string } | null;
  payment?: { transactionId?: string; status?: string; method?: string } | null; review?: unknown;
}
export interface Review { _id: string; orderId?: string; reviewerId?: string; reviewerName?: string; sellerId?: string; listingId?: string; rating: number; comment?: string; createdAt?: string; }
export interface NotificationItem { _id: string; userId: string; title: string; message: string; type?: string; isRead?: boolean; link?: string | null; createdAt?: string; }
export interface SellerApplication { _id: string; userId: string; businessName: string; businessDescription?: string; nidOrDocument?: string | null; status: string; reviewedBy?: string | null; reviewedAt?: string | null; createdAt?: string; user?: { name?: string; email?: string; image?: string | null } | null; }
export interface Subscription { _id?: string; userId?: string; planId?: string; status?: string; stripeCustomerId?: string | null; stripeSubscriptionId?: string | null; currentPeriodStart?: string | null; currentPeriodEnd?: string | null; cancelAtPeriodEnd?: boolean; }
