"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getAdminSessionServerSnapshot, getAdminSessionSnapshot, signOutAdmin, subscribeAdminSession } from "@/lib/admin-auth";
import { countries } from "@/lib/checkout";
import {
  ORDER_STATUS_LABELS,
  getOrdersServerSnapshot,
  getOrdersSnapshot,
  subscribeOrders,
  type OrderStatus,
} from "@/lib/orders";

const noopSubscribe = () => () => {};

const STATUS_OPTIONS: ("all" | OrderStatus)[] = ["all", "pending", "designing", "crafting", "shipped", "completed", "cancelled"];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function AdminOrders() {
  const router = useRouter();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const session = useSyncExternalStore(subscribeAdminSession, getAdminSessionSnapshot, getAdminSessionServerSnapshot);
  const orders = useSyncExternalStore(subscribeOrders, getOrdersSnapshot, getOrdersServerSnapshot);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | OrderStatus>("all");

  useEffect(() => {
    if (hydrated && !session) router.replace("/admin/login");
  }, [hydrated, session, router]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return orders
      .filter((order) => {
        if (status !== "all" && order.status !== status) return false;
        if (!keyword) return true;
        return (
          order.id.toLowerCase().includes(keyword) ||
          order.shipping.fullName.toLowerCase().includes(keyword) ||
          order.shipping.email.toLowerCase().includes(keyword)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, query, status]);

  function handleSignOut() {
    signOutAdmin();
    router.replace("/admin/login");
  }

  function clearFilters() {
    setQuery("");
    setStatus("all");
  }

  if (!hydrated) {
    return <p className="cart-loading">Checking your studio session…</p>;
  }

  if (!session) {
    return null;
  }

  return (
    <>
      <div className="admin-orders-bar">
        <p className="admin-session-note">Signed in as <strong>{session.email}</strong></p>
        <button className="admin-signout" type="button" onClick={handleSignOut}>Sign out</button>
      </div>

      <div className="admin-toolbar">
        <input
          className="text-input admin-search"
          type="search"
          aria-label="Search orders"
          placeholder="Search order number, name or email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          className="text-input admin-status-filter"
          aria-label="Filter by status"
          value={status}
          onChange={(event) => setStatus(event.target.value as "all" | OrderStatus)}
        >
          {STATUS_OPTIONS.map((option) => (
            <option value={option} key={option}>
              {option === "all" ? "All statuses" : ORDER_STATUS_LABELS[option]}
            </option>
          ))}
        </select>
        <span className="admin-order-count">
          {filtered.length} of {orders.length} {orders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="admin-empty">
          <h2>No orders yet</h2>
          <p>Orders placed in this browser appear here. Complete a test checkout to see the workflow end to end.</p>
          <div className="admin-empty-actions">
            <Link className="button button-primary" href="/customize">Create a test order</Link>
            <Link className="button button-secondary" href="/">Back to store</Link>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">
          <h2>No orders match your filters</h2>
          <p>Try a different order number, customer name or status.</p>
          <div className="admin-empty-actions">
            <button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button>
          </div>
        </div>
      ) : (
        <>
          <div className="admin-order-head" aria-hidden="true">
            <span>Order</span>
            <span>Customer</span>
            <span>Artworks</span>
            <span>Status</span>
          </div>
          <ul className="admin-order-list">
            {filtered.map((order) => {
              const artworkCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
              const countryName = countries.find((country) => country.code === order.shipping.country)?.name ?? order.shipping.country;
              return (
                <li className="admin-order-row" key={order.id}>
                  <div className="admin-order-cell">
                    <Link className="admin-order-id" href={`/admin/orders/${order.id}`}>{order.id}</Link>
                    <span className="admin-order-date">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="admin-order-cell">
                    <strong>{order.shipping.fullName}</strong>
                    <span>{order.shipping.email}</span>
                    <span>{countryName}</span>
                  </div>
                  <div className="admin-order-cell">
                    <strong className="admin-order-total">${order.total}</strong>
                    <span>{artworkCount} {artworkCount === 1 ? "artwork" : "artworks"}</span>
                  </div>
                  <div className="admin-order-status">
                    <span className={`status-badge status-${order.status}`}>{ORDER_STATUS_LABELS[order.status]}</span>
                    <Link className="text-link" href={`/admin/orders/${order.id}`}>View</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
