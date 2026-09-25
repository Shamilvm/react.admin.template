import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  fetchProducts, fetchProduct, createProduct, updateProduct,
  type ProductsQuery, type ProductInput,
} from "@/lib/mock/products";
import { fetchOrders, fetchOrder, updateOrderStatus, type Order, type OrdersQuery } from "@/lib/mock/orders";
import { fetchAnalytics } from "@/lib/mock/analytics";
import { fetchWebAnalytics } from "@/lib/mock/web-analytics";

export const productKeys = {
  all: ["products"] as const,
  list: (q: ProductsQuery) => ["products", "list", q] as const,
  detail: (id: string) => ["products", "detail", id] as const,
};

export const orderKeys = {
  all: ["orders"] as const,
  list: (q: OrdersQuery) => ["orders", "list", q] as const,
  detail: (id: string) => ["orders", "detail", id] as const,
};

export function useProducts(query: ProductsQuery = {}) {
  return useQuery({
    queryKey: productKeys.list(query),
    queryFn: () => fetchProducts(query),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => fetchProduct(id),
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProductInput) => createProduct(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductInput> }) => updateProduct(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useOrders(query: OrdersQuery = {}) {
  return useQuery({
    queryKey: orderKeys.list(query),
    queryFn: () => fetchOrders(query),
    placeholderData: keepPreviousData,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => fetchOrder(id),
    enabled: !!id,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Order["status"] }) => updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  });
}

export function useAnalytics() {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: fetchAnalytics,
    staleTime: 1000 * 60 * 5,
  });
}

export function useWebAnalytics() {
  return useQuery({
    queryKey: ["web-analytics"],
    queryFn: fetchWebAnalytics,
    staleTime: 1000 * 60 * 5,
  });
}
