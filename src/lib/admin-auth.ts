export type AdminSession = {
  email: string;
  signedInAt: string;
};

export const ADMIN_SESSION_KEY = "maiyu-admin-session-v1";

export const DEMO_ADMIN = {
  email: "studio@maiyu.art",
  password: "maiyu2026",
};

export function validateAdminCredentials(email: string, password: string) {
  const errors: Record<string, string> = {};
  if (!email.trim()) errors.email = "Enter your studio email";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Enter your password";
  return errors;
}

export function readAdminSession(): AdminSession | null {
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const session = parsed as Partial<AdminSession>;
    if (typeof session.email !== "string") return null;
    return { email: session.email, signedInAt: session.signedInAt ?? "" };
  } catch {
    return null;
  }
}

let cachedSession: AdminSession | null | undefined;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeAdminSession(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAdminSessionSnapshot(): AdminSession | null {
  if (cachedSession === undefined) cachedSession = readAdminSession();
  return cachedSession;
}

export function getAdminSessionServerSnapshot(): AdminSession | null {
  return null;
}

export function saveAdminSession(email: string) {
  const session: AdminSession = { email, signedInAt: new Date().toISOString() };
  try {
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Session storage can be unavailable; the page still redirects after sign-in.
  }
  cachedSession = session;
  emit();
  return session;
}

export function signOutAdmin() {
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore storage failures.
  }
  cachedSession = null;
  emit();
}

export async function signInAdmin(email: string, password: string): Promise<{ ok: boolean; message?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 700));

  const matches =
    email.trim().toLowerCase() === DEMO_ADMIN.email &&
    password === DEMO_ADMIN.password;

  if (!matches) {
    return { ok: false, message: "Email or password is incorrect. Use the demo credentials below." };
  }

  saveAdminSession(DEMO_ADMIN.email);
  return { ok: true };
}
