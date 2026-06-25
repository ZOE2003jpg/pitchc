// Local admin auth — replace `verifyCredentials` and `getSession` with calls
// to your PHP backend (e.g. POST /api/admin/login, GET /api/admin/me).
// Session is stored in localStorage for now; switch to an httpOnly cookie + JWT
// on the PHP side when you wire up the backend.

const ADMIN_EMAIL = "admin@pitchcapital.ng";
const ADMIN_PASSWORD = "Admin@123";

const SESSION_KEY = "pc_admin_session";
const PROFILE_KEY = "pc_admin_profile";

export type AdminSession = {
  email: string;
  loggedInAt: number;
};

export type AdminProfile = {
  name: string;
  phone: string;
  role: string;
};

function deriveInitials(name: string, email: string): string {
  const source = name.trim() || email;
  const parts = source.replace(/@.*/, "").split(/[.\s_-]+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function login(email: string, password: string): AdminSession | null {
  if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const session: AdminSession = { email: ADMIN_EMAIL, loggedInAt: Date.now() };
    if (typeof window !== "undefined") {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
    return session;
  }
  return null;
}

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function getSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}

export function getProfile(): AdminProfile {
  if (typeof window === "undefined") return { name: "", phone: "", role: "" };
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return { name: "", phone: "", role: "", ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { name: "", phone: "", role: "" };
}

export function saveProfile(profile: AdminProfile) {
  if (typeof window !== "undefined") {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }
}

export function getDisplayIdentity() {
  const session = getSession();
  const profile = getProfile();
  const email = session?.email ?? "";
  const name = profile.name || "";
  const role = profile.role || "";
  return {
    email,
    name,
    role,
    initials: deriveInitials(name, email),
  };
}
