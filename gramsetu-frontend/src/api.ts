export type Role = "villager" | "admin" | "officer";
export type User = { id: string; name: string; role: Role; email: string | null; phone: string | null; village: string };
export type Scheme = { id: string; title: string; category: string; description: string; eligibility: string; createdAt: string; updatedAt: string };
export type Announcement = { id: string; title: string; type: string; text: string; createdAt: string };
export type PriceRow = { id: string; crop: string; market: string; price: number; date: string; change: number | null; createdAt: string };
export type PriceEntry = Omit<PriceRow, "change"> & { officerName?: string };
export type Advisory = { id: string; title: string; message: string; officerName: string; createdAt: string };
export type Query = {
  id: string; userName: string; village: string; question: string; status: "pending" | "answered";
  reply: string | null; repliedBy?: string; repliedAt?: string; createdAt: string;
};
export type Meta = { SCHEME_CATEGORIES: string[]; ANNOUNCEMENT_TYPES: string[]; CROPS: string[]; MARKETS: string[] };

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";
const TOKEN_KEY = "gramsetu.token";

export const tokenStore = {
  get: () => {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set: (t: string) => {
    try { localStorage.setItem(TOKEN_KEY, t); } catch { /* storage unavailable */ }
  },
  clear: () => {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
  },
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Called when the server says our token is no longer valid (expired / account removed).
let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the GramSetu server. Is the backend running?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith("/auth/login")) onUnauthorized();
    throw new ApiError(res.status, data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

const qs = (params: Record<string, string | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
};

type SchemeInput = Pick<Scheme, "title" | "category" | "description" | "eligibility">;
type PriceInput = { crop: string; market: string; price: number | string; date: string };

export const api = {
  meta: () => request<Meta>("GET", "/meta"),

  register: (b: { name: string; identifier: string; password: string; village: string }) =>
    request<{ token: string; user: User }>("POST", "/auth/register", b),
  login: (b: { identifier: string; password: string; role: Role }) =>
    request<{ token: string; user: User }>("POST", "/auth/login", b),
  me: () => request<{ user: User }>("GET", "/auth/me"),

  schemes: (p: { category?: string; q?: string } = {}) => request<{ schemes: Scheme[] }>("GET", `/schemes${qs(p)}`),
  createScheme: (b: SchemeInput) => request<{ scheme: Scheme }>("POST", "/schemes", b),
  updateScheme: (id: string, b: SchemeInput) => request<{ scheme: Scheme }>("PUT", `/schemes/${id}`, b),
  deleteScheme: (id: string) => request<{ ok: true }>("DELETE", `/schemes/${id}`),

  announcements: () => request<{ announcements: Announcement[] }>("GET", "/announcements"),
  createAnnouncement: (b: Pick<Announcement, "title" | "type" | "text">) => request<{ announcement: Announcement }>("POST", "/announcements", b),
  deleteAnnouncement: (id: string) => request<{ ok: true }>("DELETE", `/announcements/${id}`),

  prices: (p: { crop?: string; market?: string } = {}) => request<{ prices: PriceRow[]; updatedAt: string | null }>("GET", `/prices${qs(p)}`),
  priceHistory: (p: { crop?: string; market?: string; limit?: string } = {}) => request<{ entries: PriceEntry[] }>("GET", `/prices/history${qs(p)}`),
  createPrice: (b: PriceInput) => request<{ entry: PriceEntry }>("POST", "/prices", b),
  updatePrice: (id: string, b: PriceInput) => request<{ entry: PriceEntry }>("PUT", `/prices/${id}`, b),
  deletePrice: (id: string) => request<{ ok: true }>("DELETE", `/prices/${id}`),

  advisories: () => request<{ advisories: Advisory[] }>("GET", "/advisories"),
  createAdvisory: (b: { title: string; message: string }) => request<{ advisory: Advisory }>("POST", "/advisories", b),
  deleteAdvisory: (id: string) => request<{ ok: true }>("DELETE", `/advisories/${id}`),

  askQuery: (question: string) => request<{ query: Query }>("POST", "/queries", { question }),
  myQueries: () => request<{ queries: Query[] }>("GET", "/queries/mine"),
  allQueries: (status?: string) => request<{ queries: Query[] }>("GET", `/queries${qs({ status })}`),
  replyQuery: (id: string, reply: string) => request<{ query: Query }>("POST", `/queries/${id}/reply`, { reply }),

  adminStats: () => request<{ schemes: number; announcements: number; announcementsThisWeek: number; pendingQueries: number; totalQueries: number }>("GET", "/stats"),
  officerStats: () => request<{ pricesToday: number; advisories: number; advisoriesThisWeek: number; marketsTracked: number; totalEntries: number }>("GET", "/stats"),
};
