export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
  createdAt?: string;
}

export interface Listing {
  _id: string;
  title: string;
  description?: string;
  price: number;
  condition?: "New" | "Like New" | "Used" | "Refurbished" | string;
  category?: string;
  location?: string;
  images?: string[];
  image?: string;
  sellerId?: string;
  sellerName?: string;
  seller?: { name?: string; image?: string | null };
  status?: string;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ListingFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "oldest" | "price-asc" | "price-desc";
}
