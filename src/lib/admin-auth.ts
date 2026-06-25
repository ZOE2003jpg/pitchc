// Mock admin auth — single hardcoded account.
// Replace with real backend (PHP/MySQL) auth when ready.

export const MOCK_ADMIN = {
  email: "admin@pitchcapital.ng",
  password: "Admin@123",
  name: "Admin User",
  role: "Administrator",
  initials: "AD",
};

const STORAGE_KEY = "pc_admin_session";

export type AdminSession = {
  email: string;
  name: string;
  role: string;
  initials: string;
  loggedInAt: number;
};

export function login(email: string, password: string): AdminSession | null {
  if (
    email.trim().toLowerCase() === MOCK_ADMIN.email &&
    password === MOCK_ADMIN.password
  ) {
    const session: AdminSession = {
      email: MOCK_ADMIN.email,
      name: MOCK_ADMIN.name,
      role: MOCK_ADMIN.role,
      initials: MOCK_ADMIN.initials,
      loggedInAt: Date.now(),
    };
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
    return session;
  }
  return null;
}

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function getSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}
