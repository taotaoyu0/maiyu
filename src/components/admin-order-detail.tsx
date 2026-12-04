"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ProductIcon } from "@/components/product-icon";
import { getAdminSessionServerSnapshot, getAdminSessionSnapshot, signOutAdmin, subscribeAdminSession } from "@/lib/admin-auth";
import { countries } from "@/lib/checkout";
import {
  getNotificationsServerSnapshot,
  getNotificationsSnapshot,
  recordNotification,
  statusNotificationKind,
  subscribeNotifications,
} from "@/lib/notifications";
import {
  ORDER_NEXT_STATUSES,
  ORDER_STATUS_LABELS,
  getOrdersServerSnapshot,
  getOrdersSnapshot,
  subscribeOrders,
  updateOrderStatus,
  type OrderStatus,
} from "@/lib/orders";

const noopSubscribe = () => () => {};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function AdminOrderDetail({ orderId }: { orderId: string }) {
  const router = useRouter();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const session = useSyncExternalStore(subscribeAdminSession, getAdminSessionSnapshot, getAdminSessionServerSnapshot);
  const orders = useSyncExternalStore(subscribeOrders, getOrdersSnapshot, getOrdersServerSnapshot);
  const notifications = useSyncExternalStore(subscribeNotifications, getNotificationsSnapshot, getNotificationsServerSnapshot);
  const order = orders.find((entry) => entry.id.toUpperCase() === orderId.trim().toUpperCase()) ?? null;
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (hydrated && !session) router.replace("/admin/login");
  }, [hydrated, session, router]);

  function handleSignOut() {
    signOutAdmin();
    router.replace("/admin/login");
  }

  function handleStatusUpdate() {
    if (!order) return;
    const target = pendingStatus ?? ORDER_NEXT_STATUSES[order.status][0];
    if (!target) return;

    const updated = updateOrderStatus(order.id, target);
    setPendingStatus(null);

    if (!updated) {
      setFeedback("Could not update this order. It may no longer exist in this browser.");
      return;
    }

    const kind = statusNotificationKind(updated.status);
    if (kind) recordNotification(updated, kind);
    setFeedback(kind
      ? `Status updated to “${ORDER_STATUS_LABELS[target]}”. Email notification queued to ${updated.shipping.email}.`
      : `Status updated to “${ORDER_STATUS_LABELS[target]}”.`);
  }

  if (!hydrated) {
    return <p className="cart-loading">Checking your studio session…</p>;
  }

  if (!session) {
    return null;
  }

  if (!order) {
    return (
      <>
        <div className="admin-orders-bar">
          <Link className="text-link admin-back" href="/admin/orders">← All orders</Link>
          <div className="admin-orders-bar-right">
            <span className="admin-session-note">Signed in as <strong>{session.email}</strong></span>
            <button className="admin-signout" type="button" onClick={handleSignOut}>Sign out</button>
          </div>
        </div>
        <div className="admin-empty">
          <h2>Order not found</h2>
          <p>No order with the number {orderId} is stored in this browser. Orders stay in the browser used at checkout until a backend is connected.</p>
          <div className="admin-empty-actions">
            <Link className="button button-primary" href="/admin/orders">Back to orders</Link>
          </div>
        </div>
      </>
    );
  }

  const artworkCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const countryName = countries.find((country) => country.code === order.shipping.country)?.name ?? order.shipping.country;
  const orderNotifications = notifications.filter((mail) => mail.orderId === order.id);

  return (
    <>
      <div className="admin-orders-bar">
        <Link className="text-link admin-back" href="/admin/orders">← All orders</Link>
        <div className="admin-orders-bar-right">
          <span className="admin-session-note">Signed in as <strong>{session.email}</strong></span>
          <button className="admin-signout" type="button" onClick={handleSignOut}>Sign out</button>
        </div>
      </div>

      <section className="admin-detail-head">
        <div>
          <p className="eyebrow">ORDER NUMBER</p>
          <p className="admin-detail-id">{order.id}</p>
          <p className="track-date">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="admin-detail-head-right">
          <span className={`status-badge status-${order.status}`}>{ORDER_STATUS_LABELS[order.status]}</span>
          <span className="admin-detail-count">{artworkCount} {artworkCount === 1 ? "artwork" : "artworks"} · ${order.total} total</span>
        </div>
      </section>

      <div className="admin-detail-layout">
        <section className="review-section">
          <header className="review-section-head">
            <h2>Artworks</h2>
            <span className="track-count">{artworkCount} in total</span>
          </header>
          <ul className="admin-detail-items">
            {order.items.map((item) => (
              <li className="admin-detail-item" key={item.id}>
                <div className="admin-detail-item-head">
                  <div className="review-thumb">
                    {item.thumbnail
                      ? <img src={item.thumbnail} alt={`Reference for ${item.themeTitle}`} />
                      : <ProductIcon category={item.theme} size={32} />}
                  </div>
                  <div>
                    <h3>{item.themeTitle}</h3>
                    <p className="track-item-meta">{item.sizeLabel} · {item.frameLabel} · ×{item.quantity}</p>
                  </div>
                  <strong className="admin-item-price">${item.unitPrice * item.quantity}</strong>
                </div>
                <dl className="admin-spec-list">
                  <div><dt>Size</dt><dd>{item.sizeLabel}</dd></div>
                  <div><dt>Frame</dt><dd>{item.frameLabel}</dd></div>
                  <div><dt>Orientation</dt><dd>{item.orientation === "portrait" ? "Portrait" : "Landscape"}</dd></div>
                  <div><dt>Subjects</dt><dd>{item.subjects ? item.subjects : "—"}</dd></div>
                  <div><dt>Inscription</dt><dd>{item.inscription.trim() ? item.inscription : "None"}</dd></div>
                  <div><dt>Background</dt><dd>{item.background}</dd></div>
                  <div><dt>Reference photos</dt><dd>{item.photoCount} uploaded</dd></div>
                  <div><dt>Unit price</dt><dd>${item.unitPrice} each</dd></div>
                  {item.requests.trim() && (
                    <div className="admin-spec-full"><dt>Special requests</dt><dd>{item.requests}</dd></div>
                  )}
                </dl>
              </li>
            ))}
          </ul>
        </section>

        <aside className="admin-detail-side">
          <section className="review-section">
            <h2>Customer & delivery</h2>
            <address className="review-address">
              <strong>{order.shipping.fullName}</strong>
              <span>{order.shipping.address1}</span>
              {order.shipping.address2 && <span>{order.shipping.address2}</span>}
              <span>{order.shipping.city}{order.shipping.region ? `, ${order.shipping.region}` : ""} {order.shipping.postalCode}</span>
              <span>{countryName}</span>
            </address>
            <div className="admin-detail-contact">
              <a href={`mailto:${order.shipping.email}`}>{order.shipping.email}</a>
              <span>{order.shipping.phone}</span>
            </div>
          </section>

          <section className="review-section">
            <h2>Update status</h2>
            {ORDER_NEXT_STATUSES[order.status].length === 0 ? (
              <p className="cart-note">
                This order is {order.status === "completed" ? "completed" : "cancelled"}. No further status changes are available.
              </p>
            ) : (
              <div className="admin-status-form">
                <label htmlFor="nextStatus">Change to</label>
                <select
                  id="nextStatus"
                  className="text-input"
                  value={pendingStatus ?? ORDER_NEXT_STATUSES[order.status][0]}
                  onChange={(event) => {
                    setPendingStatus(event.target.value as OrderStatus);
                    setFeedback("");
                  }}
                >
                  {ORDER_NEXT_STATUSES[order.status].map((status) => (
                    <option value={status} key={status}>{ORDER_STATUS_LABELS[status]}</option>
                  ))}
                </select>
                <button className="button button-primary" type="button" onClick={handleStatusUpdate}>Update status</button>
              </div>
            )}
            {feedback && <p className="admin-status-feedback" role="status">{feedback}</p>}
          </section>

          <section className="review-section">
            <h2>Email notifications</h2>
            {orderNotifications.length === 0 ? (
              <p className="cart-note">No emails have been sent for this order yet.</p>
            ) : (
              <ul className="admin-mail-list">
                {orderNotifications.map((mail) => (
                  <li className="admin-mail" key={mail.id}>
                    <div className="admin-mail-head">
                      <strong>{mail.subject}</strong>
                      <span>{new Date(mail.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                    <span className="admin-mail-to">To {mail.to}</span>
                    <details className="admin-mail-preview">
                      <summary>Preview email</summary>
                      <pre>{mail.body}</pre>
                    </details>
                  </li>
                ))}
              </ul>
            )}
            <p className="cart-note">Demo mode: emails are recorded in this browser instead of being sent. Connect an email provider before launch.</p>
          </section>

          <section className="review-section">
            <h2>Payment</h2>
            <dl className="cart-totals">
              <div><dt>Subtotal</dt><dd>${order.subtotal}</dd></div>
              <div><dt>Shipping</dt><dd>${order.shippingFee}</dd></div>
              <div className="cart-total-row"><dt>Total</dt><dd>${order.total}</dd></div>
            </dl>
            <p className="cart-note">{order.payment.brand} •••• {order.payment.last4} · Paid</p>
          </section>
        </aside>
      </div>
    </>
  );
}
