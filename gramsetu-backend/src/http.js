import { verifyToken } from "./auth.js";

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ---------- validation helpers ---------- */
export function str(value, field, { min = 1, max = 500, optional = false } = {}) {
  if (value === undefined || value === null || value === "") {
    if (optional) return undefined;
    throw new HttpError(400, `${field} is required`);
  }
  if (typeof value !== "string") throw new HttpError(400, `${field} must be text`);
  const v = value.trim();
  if (v.length < min) throw new HttpError(400, `${field} must be at least ${min} characters`);
  if (v.length > max) throw new HttpError(400, `${field} must be at most ${max} characters`);
  return v;
}

export function oneOf(value, field, allowed, { optional = false } = {}) {
  if ((value === undefined || value === null || value === "") && optional) return undefined;
  if (!allowed.includes(value)) throw new HttpError(400, `${field} must be one of: ${allowed.join(", ")}`);
  return value;
}

export function money(value, field) {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n) || n <= 0 || n > 10_000_000) {
    throw new HttpError(400, `${field} must be a positive number`);
  }
  return Math.round(n * 100) / 100;
}

export function isoDate(value, field, { optional = false } = {}) {
  if ((value === undefined || value === null || value === "") && optional) return undefined;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new HttpError(400, `${field} must be a date in YYYY-MM-DD format`);
  }
  return value;
}

/* ---------- auth middleware ---------- */
export function authenticate(store) {
  return asyncHandler(async (req, _res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const payload = verifyToken(token);
    if (!payload) throw new HttpError(401, "Please log in to continue");
    const user = await store.get("users", payload.sub);
    if (!user) throw new HttpError(401, "Account no longer exists");
    req.user = user;
    next();
  });
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, "Please log in to continue"));
  if (!roles.includes(req.user.role)) {
    return next(new HttpError(403, "You do not have permission to do this"));
  }
  next();
};

export function publicUser(u) {
  return { id: u.id, name: u.name, role: u.role, email: u.email || null, phone: u.phone || null, village: u.village || "" };
}
