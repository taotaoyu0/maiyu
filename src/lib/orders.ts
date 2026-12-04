import type { CartItem } from "@/lib/cart";
import type { ShippingDetails } from "@/lib/checkout";

export type OrderStatus = "pending" | "designing" | "crafting" | "shipped" | "completed" | "cancelled";

export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  shipping: ShippingDetails;
  subtotal: number;
  shippingFee: number;
  total: number;
  payment: { brand: string; last4: string };
};

export const ORDERS_STORAGE_KEY = "maiyu-orders-v1";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Awaiting confirmation",
  designing: "Design approval",
  crafting: "Handcrafting",
  shipped: "Shipped",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ORDER_NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ["designing", "cancelled"],
  designing: ["crafting", "cancelled"],
  crafting: ["shipped", "cancelled"],
  shipped: ["completed"],
  completed: [],
  cancelled: [],
};

export function readOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

const EMPTY_ORDERS: Order[] = [];
let cachedOrders: Order[] | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeOrders(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getOrdersSnapshot(): Order[] {
  if (cachedOrders === null) cachedOrders = readOrders();
  return cachedOrders;
}

export function getOrdersServerSnapshot(): Order[] {
  return EMPTY_ORDERS;
}

function writeOrders(orders: Order[]) {
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Storage may be unavailable; the confirmation screen still shows the order number.
  }
  cachedOrders = orders;
  emit();
}

function nextOrderId(orders: Order[]) {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  let id = "";
  do {
    id = `MY-${date}-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (orders.some((order) => order.id === id));
  return id;
}

export function createOrder(input: Omit<Order, "id" | "createdAt" | "status">): Order {
  const orders = readOrders();
  const order: Order = {
    ...input,
    id: nextOrderId(orders),
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  writeOrders([order, ...orders]);
  return order;
}

export function findOrder(orderId: string, email: string) {
  const target = orderId.trim().toUpperCase();
  const address = email.trim().toLowerCase();
  return readOrders().find((order) =>
    order.id.toUpperCase() === target && order.shipping.email.trim().toLowerCase() === address) ?? null;
}

export function updateOrderStatus(orderId: string, status: OrderStatus): Order | null {
  const target = orderId.trim().toUpperCase();
  let updated: Order | null = null;
  const next = readOrders().map((order) => {
    if (order.id.toUpperCase() !== target) return order;
    updated = { ...order, status };
    return updated;
  });

  if (updated) writeOrders(next);
  return updated;
}
