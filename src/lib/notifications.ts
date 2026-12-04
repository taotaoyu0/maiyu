import type { Order, OrderStatus } from "@/lib/orders";

export type NotificationKind =
  | "order-confirmation"
  | "designing"
  | "crafting"
  | "shipped"
  | "completed"
  | "cancelled";

export type NotificationRecord = {
  id: string;
  orderId: string;
  kind: NotificationKind;
  to: string;
  subject: string;
  body: string;
  createdAt: string;
};

export const NOTIFICATIONS_STORAGE_KEY = "maiyu-notifications-v1";
const MAX_NOTIFICATIONS = 200;

export function statusNotificationKind(status: OrderStatus): NotificationKind | null {
  switch (status) {
    case "designing":
      return "designing";
    case "crafting":
      return "crafting";
    case "shipped":
      return "shipped";
    case "completed":
      return "completed";
    case "cancelled":
      return "cancelled";
    default:
      return null;
  }
}

function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] || "there";
}

function itemSummary(order: Order) {
  return order.items
    .map((item) => `• ${item.themeTitle} — ${item.sizeLabel}, ${item.frameLabel} ×${item.quantity}`)
    .join("\n");
}

const SIGN_OFF = "With care,\nThe MAIYU studio\nstudio@maiyu.art";

function buildNotification(order: Order, kind: NotificationKind): { subject: string; body: string } {
  const name = firstName(order.shipping.fullName);

  switch (kind) {
    case "order-confirmation":
      return {
        subject: `Order ${order.id} confirmed — thank you`,
        body: `Hi ${name},

Thank you for your order ${order.id}. We have received your payment of $${order.total} USD.

Your order:
${itemSummary(order)}

What happens next:
1. Our studio studies your reference photos (2–3 business days).
2. We send a design proof for your approval before crafting starts.
3. The artwork is handcrafted by hand (production time depends on size).
4. Your piece is packed and shipped with tracking.

You can follow every stage on the Track order page with your order number and this email address.

${SIGN_OFF}`,
      };
    case "designing":
      return {
        subject: `Design proof for ${order.id} is on its way`,
        body: `Hi ${name},

Our studio has started working on the design for ${order.id}. We will email your proof shortly so you can review the composition before we begin crafting.

Reply to this email with any adjustments — we do not start the final piece until you are happy with the design.

${SIGN_OFF}`,
      };
    case "crafting":
      return {
        subject: `${order.id} is now in the studio`,
        body: `Hi ${name},

Your design is approved and the artwork is now being handcrafted from natural wheat straw.

Each piece is built up strand by strand, so slight variations in tone and texture are part of what makes it unique. We will let you know as soon as it is packed and on its way.

${SIGN_OFF}`,
      };
    case "shipped":
      return {
        subject: `${order.id} has shipped`,
        body: `Hi ${name},

Good news — your artwork has left the studio and is on its way to ${order.shipping.city}.

It is packed with a rigid protective backing for international transit. Tracking details will follow separately; delivery usually takes 5–12 business days depending on destination.

${SIGN_OFF}`,
      };
    case "completed":
      return {
        subject: `${order.id} is complete`,
        body: `Hi ${name},

Your artwork has arrived and the order is now complete. We hope it brings warmth to your home.

If anything is not right, reply within 14 days and we will make it right.

${SIGN_OFF}`,
      };
    case "cancelled":
      return {
        subject: `${order.id} has been cancelled`,
        body: `Hi ${name},

Your order ${order.id} has been cancelled by the studio. If a payment was taken, a refund of $${order.total} USD will be returned to your original payment method within 5–10 business days.

If you have any questions, just reply to this email.

${SIGN_OFF}`,
      };
  }
}

export function readNotifications(): NotificationRecord[] {
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NotificationRecord[]) : [];
  } catch {
    return [];
  }
}

const EMPTY_NOTIFICATIONS: NotificationRecord[] = [];
let cachedNotifications: NotificationRecord[] | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeNotifications(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getNotificationsSnapshot(): NotificationRecord[] {
  if (cachedNotifications === null) cachedNotifications = readNotifications();
  return cachedNotifications;
}

export function getNotificationsServerSnapshot(): NotificationRecord[] {
  return EMPTY_NOTIFICATIONS;
}

function writeNotifications(records: NotificationRecord[]) {
  const trimmed = records.slice(0, MAX_NOTIFICATIONS);
  try {
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage can be unavailable; the notification is still shown in the current session.
  }
  cachedNotifications = trimmed;
  emit();
}

export function recordNotification(order: Order, kind: NotificationKind): NotificationRecord {
  const { subject, body } = buildNotification(order, kind);
  const record: NotificationRecord = {
    id: `NT-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    orderId: order.id,
    kind,
    to: order.shipping.email,
    subject,
    body,
    createdAt: new Date().toISOString(),
  };

  writeNotifications([record, ...readNotifications()]);
  return record;
}
