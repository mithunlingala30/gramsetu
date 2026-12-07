import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Load server/.env if present (Node >= 20.12). Real environment variables win.
try {
  process.loadEnvFile(new URL("../.env", import.meta.url));
} catch {
  /* no .env file - fine */
}

const env = process.env;

let jwtSecret = env.JWT_SECRET;
if (!jwtSecret || jwtSecret.startsWith("change-me")) {
  if (env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set to a long random value in production");
  }
  // Dev only: random per start, so tokens simply expire when the server restarts.
  jwtSecret = crypto.randomBytes(48).toString("hex");
  console.warn("[config] JWT_SECRET not set - using a temporary one (logins reset on restart).");
}

export const config = {
  port: Number(env.PORT) || 5000,
  clientOrigins: (env.CLIENT_ORIGIN || "http://localhost:8443,http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  jwtSecret,
  jwtExpiresSeconds: Math.round((Number(env.JWT_EXPIRES_HOURS) || 12) * 3600),
  dbDriver: env.DB_DRIVER || "", // "firestore" | "file" | "" (auto)
  firebaseJson: env.FIREBASE_SERVICE_ACCOUNT_JSON || "",
  // relative paths are resolved from the backend folder, so it works wherever you start node from
  firebaseKeyFile: env.GOOGLE_APPLICATION_CREDENTIALS ? path.resolve(root, env.GOOGLE_APPLICATION_CREDENTIALS) : "",
  isProd: env.NODE_ENV === "production",
};

export function hasFirebaseCredentials() {
  if (config.firebaseJson) return true;
  return Boolean(config.firebaseKeyFile && fs.existsSync(config.firebaseKeyFile));
}
