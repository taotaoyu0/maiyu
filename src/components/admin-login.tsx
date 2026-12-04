"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  DEMO_ADMIN,
  getAdminSessionServerSnapshot,
  getAdminSessionSnapshot,
  signInAdmin,
  signOutAdmin,
  subscribeAdminSession,
  validateAdminCredentials,
} from "@/lib/admin-auth";

export function AdminLogin() {
  const router = useRouter();
  const session = useSyncExternalStore(subscribeAdminSession, getAdminSessionSnapshot, getAdminSessionServerSnapshot);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  function updateField(field: "email" | "password", value: string) {
    if (field === "email") setEmail(value);
    else setPassword(value);
    setFormError("");
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (signingIn) return;

    const nextErrors = validateAdminCredentials(email, password);
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSigningIn(true);
    const result = await signInAdmin(email, password);
    if (!result.ok) {
      setSigningIn(false);
      setFormError(result.message ?? "Sign-in failed. Please try again.");
      return;
    }

    router.push("/admin/orders");
  }

  function fillDemo() {
    setEmail(DEMO_ADMIN.email);
    setPassword(DEMO_ADMIN.password);
    setErrors({});
    setFormError("");
  }

  function handleSignOut() {
    signOutAdmin();
    setPassword("");
  }

  if (session) {
    return (
      <section className="admin-card">
        <p className="eyebrow">SIGNED IN</p>
        <h2>{session.email}</h2>
        <p className="form-hint">This demo session lasts until you sign out or close the browser tab.</p>
        <div className="admin-login-actions">
          <Link className="button button-primary" href="/admin/orders">Open order dashboard</Link>
          <button className="button button-secondary" type="button" onClick={handleSignOut}>Sign out</button>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-card">
      <div className="demo-access">
        <p><strong>Demo access.</strong> No real authentication is connected yet. Sign in with the studio credentials below.</p>
        <button className="test-card" type="button" onClick={fillDemo}>
          <span>{DEMO_ADMIN.email}</span>
          <small>{DEMO_ADMIN.password} · Fill form</small>
        </button>
      </div>

      <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
        <div className={`form-field${errors.email ? " has-error" : ""}`}>
          <label htmlFor="adminEmail">Studio email</label>
          <input
            id="adminEmail"
            name="adminEmail"
            className="text-input"
            type="email"
            autoComplete="username"
            placeholder="studio@maiyu.art"
            value={email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "adminEmail-error" : undefined}
          />
          {errors.email && <p className="form-error" id="adminEmail-error" role="alert">{errors.email}</p>}
        </div>

        <div className={`form-field${errors.password ? " has-error" : ""}`}>
          <label htmlFor="adminPassword">Password</label>
          <input
            id="adminPassword"
            name="adminPassword"
            className="text-input"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => updateField("password", event.target.value)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "adminPassword-error" : undefined}
          />
          {errors.password && <p className="form-error" id="adminPassword-error" role="alert">{errors.password}</p>}
        </div>

        {formError && <p className="form-error admin-form-error" role="alert">{formError}</p>}

        <div className="admin-login-actions">
          <button className="button button-primary" type="submit" disabled={signingIn}>
            {signingIn ? "Signing in…" : "Sign in"}
          </button>
          <Link className="text-link" href="/">← Back to store</Link>
        </div>
      </form>
    </section>
  );
}
