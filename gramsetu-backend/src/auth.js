// Password hashing (scrypt) and signed login tokens (HS256 JWT) using only node:crypto.
import crypto from "node:crypto";
import { config } from "./config.js";

const b64u = (buf) => Buffer.from(buf).toString("base64url");

/* ---------- passwords ---------- */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password, stored) {
  const [scheme, saltHex, hashHex] = String(stored || "").split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

// Used so that "unknown user" takes as long as "wrong password".
export const DUMMY_HASH = hashPassword("gramsetu-dummy-password");

/* ---------- tokens ---------- */
const HEADER = b64u(JSON.stringify({ alg: "HS256", typ: "JWT" }));

function sign(data, secret) {
  return crypto.createHmac("sha256", secret).update(data).digest("base64url");
}

export function signToken(payload, { secret = config.jwtSecret, expiresIn = config.jwtExpiresSeconds } = {}) {
  const now = Math.floor(Date.now() / 1000);
  const body = b64u(JSON.stringify({ ...payload, iat: now, exp: now + expiresIn }));
  const data = `${HEADER}.${body}`;
  return `${data}.${sign(data, secret)}`;
}

export function verifyToken(token, { secret = config.jwtSecret } = {}) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3 || parts[0] !== HEADER) return null; // rejects alg:none and other algorithms
  const expected = Buffer.from(sign(`${parts[0]}.${parts[1]}`, secret));
  const given = Buffer.from(parts[2]);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
