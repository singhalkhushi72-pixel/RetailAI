import { Product, Coupon, CategoryMetadata } from "../types";

export const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: "Aviator Pro 14 Laptop", category: "Laptops", price: 78990, mrp: 94990, stock: 14, rating: 4.6, reviews: 212, sold: 340, badge: "bestseller" },
  { id: 2, name: "NimbusBook Air 13", category: "Laptops", price: 64990, mrp: 72990, stock: 3, rating: 4.4, reviews: 98, sold: 150, badge: "" },
  { id: 3, name: "Vortex X9 Gaming Tower", category: "Gaming PCs", price: 154990, mrp: 179990, stock: 6, rating: 4.8, reviews: 64, sold: 41, badge: "trending" },
  { id: 4, name: "Vortex Mini RTX Rig", category: "Gaming PCs", price: 112990, mrp: 129990, stock: 0, rating: 4.7, reviews: 52, sold: 33, badge: "" },
  { id: 5, name: "Halcyon 5G Smartphone", category: "Smartphones", price: 34990, mrp: 41990, stock: 28, rating: 4.5, reviews: 410, sold: 890, badge: "bestseller" },
  { id: 6, name: "Halcyon Lite 5G", category: "Smartphones", price: 18990, mrp: 22990, stock: 2, rating: 4.2, reviews: 180, sold: 520, badge: "" },
  { id: 7, name: "SlateTab 11 Pro", category: "Tablets", price: 29990, mrp: 34990, stock: 11, rating: 4.3, reviews: 76, sold: 120, badge: "new" },
  { id: 8, name: "SlateTab Mini 8", category: "Tablets", price: 16990, mrp: 19990, stock: 19, rating: 4.1, reviews: 44, sold: 88, badge: "" },
  { id: 9, name: "PulseFit Watch GT", category: "Smartwatches", price: 8990, mrp: 11990, stock: 34, rating: 4.4, reviews: 290, sold: 610, badge: "" },
  { id: 10, name: "PulseFit Watch Nova", category: "Smartwatches", price: 13990, mrp: 16990, stock: 1, rating: 4.6, reviews: 120, sold: 210, badge: "trending" },
  { id: 11, name: "EchoWave ANC Headphones", category: "Audio", price: 6490, mrp: 8990, stock: 47, rating: 4.5, reviews: 340, sold: 780, badge: "" },
  { id: 12, name: "EchoWave Studio Speaker", category: "Audio", price: 11990, mrp: 14990, stock: 8, rating: 4.3, reviews: 66, sold: 95, badge: "" },
  { id: 13, name: "ClearView 27in QHD Monitor", category: "Monitors", price: 22990, mrp: 27990, stock: 15, rating: 4.6, reviews: 88, sold: 140, badge: "" },
  { id: 14, name: "ClearView UltraWide 34in", category: "Monitors", price: 44990, mrp: 52990, stock: 4, rating: 4.7, reviews: 39, sold: 52, badge: "new" },
  { id: 15, name: "Windows 11 Pro License", category: "Software", price: 13990, mrp: 16990, stock: 99, rating: 4.2, reviews: 520, sold: 1200, badge: "" },
  { id: 16, name: "Office 365 Business", category: "Software", price: 5990, mrp: 7490, stock: 75, rating: 4.3, reviews: 410, sold: 980, badge: "" }
];

export const CAT_METADATA: Record<string, CategoryMetadata> = {
  "Laptops": {
    name: "Laptops",
    icon: "Laptop",
    bg: "from-[#8E7CFB] to-[#5A3FE0]",
    iconColor: "text-white"
  },
  "Gaming PCs": {
    name: "Gaming PCs",
    icon: "Cpu",
    bg: "from-[#1A1230] to-[#3A1E5C]",
    iconColor: "text-[#B49BFF]"
  },
  "Smartphones": {
    name: "Smartphones",
    icon: "Smartphone",
    bg: "from-[#FF8A6B] to-[#FF5C7C]",
    iconColor: "text-white"
  },
  "Tablets": {
    name: "Tablets",
    icon: "Tablet",
    bg: "from-[#4ADEDE] to-[#17C3E6]",
    iconColor: "text-white"
  },
  "Smartwatches": {
    name: "Smartwatches",
    icon: "Watch",
    bg: "from-[#FF7FA6] to-[#FF5C7C]",
    iconColor: "text-white"
  },
  "Audio": {
    name: "Audio",
    icon: "Headphones",
    bg: "from-[#5AC4FF] to-[#3B7CF5]",
    iconColor: "text-white"
  },
  "Monitors": {
    name: "Monitors",
    icon: "Tv",
    bg: "from-[#FFD166] to-[#F5B93F]",
    iconColor: "text-[#3A2A00]"
  },
  "Software": {
    name: "Software",
    icon: "Disc",
    bg: "from-[#B49BFF] to-[#7C5CFC]",
    iconColor: "text-white"
  }
};

export const COUPONS: Record<string, Coupon> = {
  WELCOME10: { code: "WELCOME10", type: "pct", value: 10, min: 0, label: "10% off your first order" },
  FESTIVE500: { code: "FESTIVE500", type: "flat", value: 500, min: 5000, label: "₹500 off orders above ₹5,000" },
  MEGA15: { code: "MEGA15", type: "pct", value: 15, min: 10000, label: "15% off orders above ₹10,000" }
};

export const BRANDS = [
  "Apple", "Samsung", "Dell", "HP", "Lenovo", "ASUS", "MSI", "Sony", "JBL", "LG", "Microsoft", "Intel", "AMD", "NVIDIA"
];
