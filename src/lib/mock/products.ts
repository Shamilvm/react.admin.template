import { sleep } from "@/lib/utils";

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: "active" | "draft" | "archived";
  rating: number;
  reviews: number;
  imageUrl?: string;
  description: string;
  tags: string[];
  createdAt: string;
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Pro Headphones X1", sku: "PHX-001", category: "Electronics", price: 299, stock: 142, status: "active", rating: 4.8, reviews: 1240, description: "Premium noise-cancelling wireless headphones with 40-hour battery.", tags: ["audio", "wireless", "premium"], createdAt: "2024-01-10" },
  { id: "p2", name: "Ergonomic Office Chair", sku: "EOC-002", category: "Furniture", price: 649, stock: 38, status: "active", rating: 4.6, reviews: 892, description: "Fully adjustable lumbar support chair for long workdays.", tags: ["ergonomic", "office"], createdAt: "2024-02-15" },
  { id: "p3", name: "Smart Watch Ultra", sku: "SWU-003", category: "Electronics", price: 499, stock: 215, status: "active", rating: 4.7, reviews: 2108, description: "Advanced health tracking smartwatch with AMOLED display.", tags: ["wearable", "health", "premium"], createdAt: "2024-03-01" },
  { id: "p4", name: "Mechanical Keyboard TKL", sku: "MKT-004", category: "Electronics", price: 189, stock: 0, status: "draft", rating: 4.5, reviews: 456, description: "Tenkeyless mechanical keyboard with Cherry MX switches.", tags: ["keyboard", "mechanical"], createdAt: "2024-03-15" },
  { id: "p5", name: "Standing Desk Pro", sku: "SDP-005", category: "Furniture", price: 899, stock: 22, status: "active", rating: 4.9, reviews: 321, description: "Electric height-adjustable standing desk with memory presets.", tags: ["desk", "ergonomic", "premium"], createdAt: "2024-04-01" },
  { id: "p6", name: "4K Webcam Studio", sku: "WCS-006", category: "Electronics", price: 229, stock: 88, status: "active", rating: 4.4, reviews: 678, description: "4K ultra-HD webcam for professional streaming and meetings.", tags: ["camera", "streaming"], createdAt: "2024-04-20" },
  { id: "p7", name: "Portable SSD 2TB", sku: "SSD-007", category: "Storage", price: 159, stock: 304, status: "active", rating: 4.6, reviews: 1567, description: "Rugged USB-C portable SSD with 2TB capacity.", tags: ["storage", "portable"], createdAt: "2024-05-01" },
  { id: "p8", name: "LED Desk Lamp Pro", sku: "LDP-008", category: "Accessories", price: 89, stock: 0, status: "archived", rating: 4.3, reviews: 234, description: "Adjustable LED desk lamp with wireless charging base.", tags: ["lighting", "wireless"], createdAt: "2023-11-01" },
];

export interface ProductsQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  status?: string;
}

export interface PaginatedProducts {
  data: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export async function fetchProducts(query: ProductsQuery = {}): Promise<PaginatedProducts> {
  await sleep(400);
  const { page = 1, pageSize = 10, search = "", category, status } = query;
  let filtered = [...PRODUCTS];
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  }
  if (category) filtered = filtered.filter((p) => p.category === category);
  if (status) filtered = filtered.filter((p) => p.status === status);
  const total = filtered.length;
  return { data: filtered.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize };
}

export async function fetchProduct(id: string): Promise<Product | null> {
  await sleep(300);
  return PRODUCTS.find((p) => p.id === id) ?? null;
}

export const PRODUCT_CATEGORIES = ["Electronics", "Furniture", "Storage", "Accessories"] as const;

export type ProductInput = Omit<Product, "id" | "rating" | "reviews" | "createdAt">;

export async function createProduct(data: ProductInput): Promise<Product> {
  await sleep(500);
  const product: Product = {
    ...data,
    id: `p${Date.now()}`,
    rating: 0,
    reviews: 0,
    createdAt: new Date().toISOString().split("T")[0],
  };
  PRODUCTS.unshift(product);
  return product;
}

export async function updateProduct(id: string, data: Partial<ProductInput>): Promise<Product> {
  await sleep(400);
  const idx = PRODUCTS.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Product not found");
  PRODUCTS[idx] = { ...PRODUCTS[idx], ...data };
  return PRODUCTS[idx];
}
