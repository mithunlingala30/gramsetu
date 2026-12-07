import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { HttpError, authenticate as makeAuth } from "./http.js";
import { authRoutes } from "./routes/auth.js";
import {
  schemeRoutes,
  announcementRoutes,
  priceRoutes,
  advisoryRoutes,
  queryRoutes,
  statsRoutes,
  meta,
} from "./routes/content.js";
import { openapi } from "./openapi.js";

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public");

export function createApp(store) {
  const app = express();
  const authenticate = makeAuth(store);

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(
    cors((req, cb) => {
      const origin = req.headers.origin;
      // Allowed: no Origin header (curl), the configured React origins, and this server itself
      // (so Swagger UI at /api-docs can call the API).
      const sameOrigin = origin && origin === `${req.protocol}://${req.get("host")}`;
      if (!origin || sameOrigin || config.clientOrigins.includes(origin)) return cb(null, { origin: true });
      cb(new HttpError(403, "Origin not allowed"));
    }),
  );
  app.use(express.json({ limit: "50kb" }));
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.get("/", (_req, res) =>
    res.json({
      name: "GramSetu API",
      status: "running",
      db: store.driver,
      docs: "/api-docs",
      try: ["/api-docs", "/api/health", "/api/schemes", "/api/prices", "/api/announcements"],
    }),
  );
  app.use(express.static(publicDir, { maxAge: "1d" })); // favicon for the API pages

  // Swagger UI (interactive API documentation) + raw OpenAPI JSON
  app.get("/api-docs.json", (_req, res) => res.json(openapi));
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(openapi, {
      customSiteTitle: "GramSetu API",
      customfavIcon: "/favicon.svg",
      customCss: ".swagger-ui .topbar { display: none } .swagger-ui .info .title { color: #2e7d32 }",
      swaggerOptions: { persistAuthorization: true, tryItOutEnabled: true },
    }),
  );
  app.get("/api/health", (_req, res) => res.json({ ok: true, db: store.driver }));
  app.get("/api/meta", (_req, res) => res.json(meta));
  app.use("/api/auth", authRoutes(store, authenticate));
  app.use("/api/schemes", schemeRoutes(store, authenticate));
  app.use("/api/announcements", announcementRoutes(store, authenticate));
  app.use("/api/prices", priceRoutes(store, authenticate));
  app.use("/api/advisories", advisoryRoutes(store, authenticate));
  app.use("/api/queries", queryRoutes(store, authenticate));
  app.use("/api/stats", statsRoutes(store, authenticate));

  app.use("/api", (_req, _res, next) => next(new HttpError(404, "Not found")));

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && "body" in err) return res.status(400).json({ error: "Invalid JSON body" });
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: "Something went wrong on the server" });
  });

  return app;
}
