export type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
};
export type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  status: string;
  views: number;
  isFeatured: boolean;
  rejectionReason?: string;
  createdAt: string;
  sellerId?: string;
  category?: { _id: string; name: string };
  seller?: {
    _id: string;
    name: string;
    email?: string;
    image?: string;
    businessName?: string;
    createdAt?: string;
  };
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};