export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  mrp: number;
  stock: number;
  rating: number;
  reviews: number;
  sold: number;
  badge: "bestseller" | "trending" | "new" | "";
}

export interface Order {
  id: string;
  name: string;
  amt: number;
  status: "Pending" | "Packed" | "Dispatched" | "Delivered" | "Cancelled" | "Returned" | "Refunded";
  timestamp: string;
  items: {
    productId: number;
    name: string;
    qty: number;
    price: number;
  }[];
}

export interface Cart {
  [productId: number]: number;
}

export interface Coupon {
  code: string;
  type: "pct" | "flat";
  value: number;
  min: number;
  label: string;
}

export interface CategoryMetadata {
  name: string;
  icon: string;
  bg: string;
  iconColor: string;
}
