import { sleep } from "@/lib/utils";

export interface Order {
  id: string;
  orderNumber: string;
  customer: { name: string; email: string; avatarUrl?: string };
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
  total: number;
  items: number;
  createdAt: string;
  updatedAt: string;
  paymentMethod: string;
  shippingAddress: string;
}

const statuses: Order["status"][] = ["pending", "processing", "shipped", "delivered", "cancelled", "refunded"];
const customers = [
  { name: "Alice Johnson", email: "alice@example.com" },
  { name: "Bob Smith", email: "bob@example.com" },
  { name: "Carol Davis", email: "carol@example.com" },
  { name: "Dan Wilson", email: "dan@example.com" },
  { name: "Eve Martinez", email: "eve@example.com" },
];

function generateOrders(): Order[] {
  return Array.from({ length: 50 }, (_, i) => {
    const customer = customers[i % customers.length];
    const date = new Date(2026, 8, 23 - Math.floor(i / 2), 10 + (i % 12));
    return {
      id: `o${i + 1}`,
      orderNumber: `#${10001 + i}`,
      customer,
      status: statuses[i % statuses.length],
      total: Math.round((49 + i * 23.7) * 100) / 100,
      items: (i % 5) + 1,
      createdAt: date.toISOString(),
      updatedAt: new Date(date.getTime() + 3600000).toISOString(),
      paymentMethod: i % 3 === 0 ? "PayPal" : i % 3 === 1 ? "Visa *4242" : "Mastercard *1234",
      shippingAddress: "123 Main St, City, ST 12345",
    };
  });
}

const ORDERS = generateOrders();

export interface OrdersQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PaginatedOrders {
  data: Order[];
  total: number;
  page: number;
  pageSize: number;
}

export async function fetchOrders(query: OrdersQuery = {}): Promise<PaginatedOrders> {
  await sleep(400);
  const { page = 1, pageSize = 10, search = "", status } = query;
  let filtered = [...ORDERS];
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (o) => o.orderNumber.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q),
    );
  }
  if (status) filtered = filtered.filter((o) => o.status === status);
  const total = filtered.length;
  return { data: filtered.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize };
}

export async function fetchOrder(id: string): Promise<Order | null> {
  await sleep(300);
  return ORDERS.find((o) => o.id === id) ?? null;
}

export async function updateOrderStatus(id: string, status: Order["status"]): Promise<Order> {
  await sleep(400);
  const order = ORDERS.find((o) => o.id === id);
  if (!order) throw new Error("Order not found");
  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
}

/** The next status in the happy-path fulfillment flow, or null when the order is final. */
export function nextOrderStatus(status: Order["status"]): Order["status"] | null {
  const flow: Partial<Record<Order["status"], Order["status"]>> = {
    pending: "processing",
    processing: "shipped",
    shipped: "delivered",
  };
  return flow[status] ?? null;
}
