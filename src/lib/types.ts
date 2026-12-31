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
export type Order = {
  _id: string;
  listingId: string;
  amount: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  listing?: { title: string; image: string; price: number };
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode?: string;
  };
  timeline: { status: string; at: string; note?: string }[];
  createdAt: string;
  updatedAt: string;
  seller?: { _id: string; name: string; image?: string; businessName?: string };
  buyer?: { _id: string; name: string };
  payment?: {
    transactionId: string;
    status: string;
    method: string;
    amount: number;
    paidAt?: string;
  } | null;
};

export type UserRow = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  sellerStatus?: string;
  businessName?: string;
  businessDescription?: string;
  phone?: string;
  isBanned?: boolean;
  createdAt: string;
};

export type SellerApplication = {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: string;
  rejectionReason?: string;
  createdAt: string;
  user?: { _id: string; name: string; email: string; image?: string };
};

export type Review = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  listing?: { title: string; image: string };
  reviewer?: { _id: string; name: string; image?: string };
  seller?: { _id: string; name: string; businessName?: string };
};
