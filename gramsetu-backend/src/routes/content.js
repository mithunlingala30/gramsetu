import { Router } from "express";
import { HttpError, asyncHandler, requireRole, str, oneOf, money, isoDate } from "../http.js";

export const SCHEME_CATEGORIES = ["Farmers", "Women", "Students", "Elderly", "General"];
export const ANNOUNCEMENT_TYPES = ["Water", "Meeting", "Electricity", "Event", "General"];
const byNewest = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt));
const now = () => new Date().toISOString();

async function mustFind(store, col, id, label) {
  const doc = await store.get(col, id);
  if (!doc) throw new HttpError(404, `${label} not found`);
  return doc;
}

/* ===================== Schemes ===================== */
export function schemeRoutes(store, authenticate) {
  const r = Router();
  const admin = [authenticate, requireRole("admin")];
  const parse = (b = {}) => ({
    title: str(b.title, "Scheme title", { min: 3, max: 120 }),
    category: oneOf(b.category, "Category", SCHEME_CATEGORIES),
    description: str(b.description, "Description", { min: 10, max: 800 }),
    eligibility: str(b.eligibility, "Who can apply", { min: 3, max: 200 }),
  });

  r.get(
    "/",
    asyncHandler(async (req, res) => {
      const { category, q } = req.query;
      let list = await store.list("schemes");
      if (typeof category === "string" && category && category !== "All") list = list.filter((s) => s.category === category);
      if (typeof q === "string" && q.trim()) {
        const needle = q.trim().toLowerCase();
        list = list.filter((s) => `${s.title} ${s.description} ${s.eligibility}`.toLowerCase().includes(needle));
      }
      res.json({ schemes: list.sort(byNewest) });
    }),
  );
  r.post(
    "/",
    ...admin,
    asyncHandler(async (req, res) => {
      const s = await store.create("schemes", { ...parse(req.body), createdAt: now(), updatedAt: now(), createdBy: req.user.id });
      res.status(201).json({ scheme: s });
    }),
  );
  r.put(
    "/:id",
    ...admin,
    asyncHandler(async (req, res) => {
      await mustFind(store, "schemes", req.params.id, "Scheme");
      res.json({ scheme: await store.update("schemes", req.params.id, { ...parse(req.body), updatedAt: now() }) });
    }),
  );
  r.delete(
    "/:id",
    ...admin,
    asyncHandler(async (req, res) => {
      await mustFind(store, "schemes", req.params.id, "Scheme");
      await store.remove("schemes", req.params.id);
      res.json({ ok: true });
    }),
  );
  return r;
}

/* ===================== Announcements ===================== */
export function announcementRoutes(store, authenticate) {
  const r = Router();
  const admin = [authenticate, requireRole("admin")];
  const parse = (b = {}) => ({
    title: str(b.title, "Title", { min: 3, max: 120 }),
    type: oneOf(b.type, "Type", ANNOUNCEMENT_TYPES),
    text: str(b.text, "Details", { min: 5, max: 1000 }),
  });

  r.get(
    "/",
    asyncHandler(async (_req, res) => {
      res.json({ announcements: (await store.list("announcements")).sort(byNewest) });
    }),
  );
  r.post(
    "/",
    ...admin,
    asyncHandler(async (req, res) => {
      const a = await store.create("announcements", { ...parse(req.body), createdAt: now(), createdBy: req.user.id });
      res.status(201).json({ announcement: a });
    }),
  );
  r.put(
    "/:id",
    ...admin,
    asyncHandler(async (req, res) => {
      await mustFind(store, "announcements", req.params.id, "Announcement");
      res.json({ announcement: await store.update("announcements", req.params.id, parse(req.body)) });
    }),
  );
  r.delete(
    "/:id",
    ...admin,
    asyncHandler(async (req, res) => {
      await mustFind(store, "announcements", req.params.id, "Announcement");
      await store.remove("announcements", req.params.id);
      res.json({ ok: true });
    }),
  );
  return r;
}

/* ===================== Crop prices ===================== */
export const CROPS = ["Paddy", "Tomato", "Groundnut", "Ragi", "Onion", "Maize", "Sugarcane", "Banana"];
export const MARKETS = ["Kaveripattinam", "Hosur", "Krishnagiri", "Dharmapuri", "Salem"];

export function priceRoutes(store, authenticate) {
  const r = Router();
  const officer = [authenticate, requireRole("officer")];
  const newestFirst = (a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt));

  const parse = (b = {}) => ({
    crop: str(b.crop, "Crop", { min: 2, max: 40 }),
    market: str(b.market, "Market", { min: 2, max: 60 }),
    price: money(b.price, "Price per quintal"),
    date: isoDate(b.date, "Date"),
  });

  // Latest price for each crop+market, with % change versus the previous entry.
  r.get(
    "/",
    asyncHandler(async (req, res) => {
      const { crop, market } = req.query;
      const groups = new Map();
      for (const e of await store.list("prices")) {
        const k = `${e.crop}|${e.market}`;
        (groups.get(k) || groups.set(k, []).get(k)).push(e);
      }
      let rows = [...groups.values()].map((entries) => {
        entries.sort(newestFirst);
        const [latest, prev] = entries;
        const change = prev ? Math.round(((latest.price - prev.price) / prev.price) * 1000) / 10 : null;
        return { ...latest, change };
      });
      if (typeof crop === "string" && crop && crop !== "All") rows = rows.filter((x) => x.crop === crop);
      if (typeof market === "string" && market && market !== "All") rows = rows.filter((x) => x.market === market);
      rows.sort((a, b) => a.crop.localeCompare(b.crop) || a.market.localeCompare(b.market));
      res.json({ prices: rows, updatedAt: rows.map((x) => x.createdAt).sort().pop() || null });
    }),
  );

  // Historical records (newest first). Optional crop / market / limit filters.
  r.get(
    "/history",
    asyncHandler(async (req, res) => {
      const { crop, market } = req.query;
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 60, 1), 500);
      let list = await store.list("prices");
      if (typeof crop === "string" && crop) list = list.filter((x) => x.crop === crop);
      if (typeof market === "string" && market) list = list.filter((x) => x.market === market);
      res.json({ entries: list.sort(newestFirst).slice(0, limit) });
    }),
  );

  r.post(
    "/",
    ...officer,
    asyncHandler(async (req, res) => {
      const entry = await store.create("prices", { ...parse(req.body), createdAt: now(), updatedBy: req.user.id, officerName: req.user.name });
      res.status(201).json({ entry });
    }),
  );
  r.put(
    "/:id",
    ...officer,
    asyncHandler(async (req, res) => {
      await mustFind(store, "prices", req.params.id, "Price entry");
      res.json({ entry: await store.update("prices", req.params.id, { ...parse(req.body), updatedBy: req.user.id, officerName: req.user.name }) });
    }),
  );
  r.delete(
    "/:id",
    ...officer,
    asyncHandler(async (req, res) => {
      await mustFind(store, "prices", req.params.id, "Price entry");
      await store.remove("prices", req.params.id);
      res.json({ ok: true });
    }),
  );
  return r;
}

/* ===================== Farming advisories ===================== */
export function advisoryRoutes(store, authenticate) {
  const r = Router();
  const officer = [authenticate, requireRole("officer")];

  r.get(
    "/",
    asyncHandler(async (_req, res) => {
      res.json({ advisories: (await store.list("advisories")).sort(byNewest) });
    }),
  );
  r.post(
    "/",
    ...officer,
    asyncHandler(async (req, res) => {
      const b = req.body || {};
      const a = await store.create("advisories", {
        title: str(b.title, "Title", { min: 3, max: 120 }),
        message: str(b.message, "Advisory message", { min: 10, max: 1000 }),
        officerName: req.user.name,
        createdAt: now(),
        createdBy: req.user.id,
      });
      res.status(201).json({ advisory: a });
    }),
  );
  r.delete(
    "/:id",
    ...officer,
    asyncHandler(async (req, res) => {
      await mustFind(store, "advisories", req.params.id, "Advisory");
      await store.remove("advisories", req.params.id);
      res.json({ ok: true });
    }),
  );
  return r;
}

/* ===================== Villager queries ===================== */
export function queryRoutes(store, authenticate) {
  const r = Router();

  // Villager: ask a question
  r.post(
    "/",
    authenticate,
    requireRole("villager"),
    asyncHandler(async (req, res) => {
      const q = await store.create("queries", {
        userId: req.user.id,
        userName: req.user.name,
        village: req.user.village || "",
        question: str((req.body || {}).question, "Question", { min: 5, max: 500 }),
        status: "pending",
        reply: null,
        createdAt: now(),
      });
      res.status(201).json({ query: q });
    }),
  );

  // Villager: my questions
  r.get(
    "/mine",
    authenticate,
    requireRole("villager"),
    asyncHandler(async (req, res) => {
      res.json({ queries: (await store.where("queries", "userId", req.user.id)).sort(byNewest) });
    }),
  );

  // Admin: all questions (?status=pending|answered)
  r.get(
    "/",
    authenticate,
    requireRole("admin"),
    asyncHandler(async (req, res) => {
      let list = await store.list("queries");
      if (req.query.status === "pending" || req.query.status === "answered") list = list.filter((x) => x.status === req.query.status);
      res.json({ queries: list.sort(byNewest) });
    }),
  );

  // Admin: reply
  r.post(
    "/:id/reply",
    authenticate,
    requireRole("admin"),
    asyncHandler(async (req, res) => {
      await mustFind(store, "queries", req.params.id, "Query");
      const updated = await store.update("queries", req.params.id, {
        reply: str((req.body || {}).reply, "Reply", { min: 2, max: 1000 }),
        status: "answered",
        repliedBy: req.user.name,
        repliedAt: now(),
      });
      res.json({ query: updated });
    }),
  );
  return r;
}

/* ===================== Dashboard stats ===================== */
export function statsRoutes(store, authenticate) {
  const r = Router();
  r.get(
    "/",
    authenticate,
    requireRole("admin", "officer"),
    asyncHandler(async (req, res) => {
      const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
      const today = new Date().toISOString().slice(0, 10);
      if (req.user.role === "admin") {
        const [schemes, anns, queries] = await Promise.all([store.list("schemes"), store.list("announcements"), store.list("queries")]);
        return res.json({
          schemes: schemes.length,
          announcements: anns.length,
          announcementsThisWeek: anns.filter((a) => a.createdAt >= weekAgo).length,
          pendingQueries: queries.filter((q) => q.status === "pending").length,
          totalQueries: queries.length,
        });
      }
      const [prices, advisories] = await Promise.all([store.list("prices"), store.list("advisories")]);
      res.json({
        pricesToday: prices.filter((p) => p.date === today).length,
        advisories: advisories.length,
        advisoriesThisWeek: advisories.filter((a) => a.createdAt >= weekAgo).length,
        marketsTracked: new Set(prices.map((p) => p.market)).size,
        totalEntries: prices.length,
      });
    }),
  );
  return r;
}

export const meta = { SCHEME_CATEGORIES, ANNOUNCEMENT_TYPES, CROPS, MARKETS };
