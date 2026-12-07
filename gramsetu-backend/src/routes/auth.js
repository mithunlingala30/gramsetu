import { Router } from "express";
import { hashPassword, verifyPassword, signToken, DUMMY_HASH } from "../auth.js";
import { HttpError, asyncHandler, str, publicUser } from "../http.js";

export const ROLES = ["villager", "admin", "officer"];
const ROLE_LABEL = { villager: "Villager", admin: "Panchayat Admin", officer: "Agriculture Officer" };

// "9876543210" / "+91 98765 43210" / "Name@Mail.com" -> canonical key + type
export function normalizeIdentifier(raw) {
  const v = str(raw, "Phone number or email", { max: 120 });
  if (v.includes("@")) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new HttpError(400, "Enter a valid email address");
    return { key: v.toLowerCase(), email: v.toLowerCase(), phone: null };
  }
  let digits = v.replace(/[\s()-]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  if (!/^[6-9]\d{9}$/.test(digits)) throw new HttpError(400, "Enter a valid 10-digit mobile number or an email");
  return { key: digits, email: null, phone: digits };
}

function checkPassword(p) {
  if (typeof p !== "string" || p.length < 8) throw new HttpError(400, "Password must be at least 8 characters");
  if (p.length > 128) throw new HttpError(400, "Password is too long");
  return p;
}

// Very small in-memory brute-force guard: 8 failed logins / 15 min per ip+account.
function createLimiter(max = 8, windowMs = 15 * 60 * 1000) {
  const hits = new Map();
  return {
    blocked(key) {
      const e = hits.get(key);
      if (!e) return false;
      if (Date.now() - e.start > windowMs) return hits.delete(key), false;
      return e.count >= max;
    },
    fail(key) {
      const e = hits.get(key);
      if (!e || Date.now() - e.start > windowMs) hits.set(key, { count: 1, start: Date.now() });
      else e.count += 1;
    },
    reset(key) {
      hits.delete(key);
    },
  };
}

export function authRoutes(store, authenticate) {
  const r = Router();
  const limiter = createLimiter();

  r.post(
    "/register",
    asyncHandler(async (req, res) => {
      const { name, identifier, password, village } = req.body || {};
      const id = normalizeIdentifier(identifier);
      const user = {
        name: str(name, "Full name", { min: 2, max: 80 }),
        village: str(village, "Village", { min: 2, max: 80 }),
        identifier: id.key,
        email: id.email,
        phone: id.phone,
        passwordHash: hashPassword(checkPassword(password)),
        role: "villager", // staff accounts are never self-registered
        createdAt: new Date().toISOString(),
      };
      if ((await store.where("users", "identifier", user.identifier)).length) {
        throw new HttpError(409, "An account with this phone/email already exists. Please log in.");
      }
      const created = await store.create("users", user);
      res.status(201).json({ token: signToken({ sub: created.id, role: created.role }), user: publicUser(created) });
    }),
  );

  r.post(
    "/login",
    asyncHandler(async (req, res) => {
      const { identifier, password, role } = req.body || {};
      const id = normalizeIdentifier(identifier);
      if (typeof password !== "string" || !password) throw new HttpError(400, "Password is required");
      const limitKey = `${req.ip}|${id.key}`;
      if (limiter.blocked(limitKey)) {
        throw new HttpError(429, "Too many failed attempts. Please wait 15 minutes and try again.");
      }
      const [user] = await store.where("users", "identifier", id.key);
      const ok = verifyPassword(password, user ? user.passwordHash : DUMMY_HASH);
      if (!user || !ok) {
        limiter.fail(limitKey);
        throw new HttpError(401, "Incorrect phone/email or password");
      }
      if (role !== undefined && role !== user.role) {
        throw new HttpError(
          403,
          ROLES.includes(role)
            ? `This account is not a ${ROLE_LABEL[role]} account. Choose "${ROLE_LABEL[user.role]}" to sign in.`
            : "Unknown role",
        );
      }
      limiter.reset(limitKey);
      res.json({ token: signToken({ sub: user.id, role: user.role }), user: publicUser(user) });
    }),
  );

  r.get("/me", authenticate, (req, res) => res.json({ user: publicUser(req.user) }));

  return r;
}
