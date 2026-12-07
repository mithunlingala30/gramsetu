// OpenAPI 3 description of the GramSetu API, served as Swagger UI at /api-docs.
import { SCHEME_CATEGORIES, ANNOUNCEMENT_TYPES, CROPS, MARKETS } from "./routes/content.js";

const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const json = (schema) => ({ "application/json": { schema } });
const ok = (description, schema) => ({ description, content: json(schema) });
const idParam = { name: "id", in: "path", required: true, schema: { type: "string" } };
const secured = [{ bearerAuth: [] }];
const errors = (...codes) =>
  Object.fromEntries(
    codes.map((c) => [
      String(c),
      {
        description: { 400: "Validation error", 401: "Not logged in", 403: "Wrong role", 404: "Not found", 409: "Conflict", 429: "Too many attempts" }[c],
        content: json(ref("Error")),
      },
    ]),
  );
const body = (schema) => ({ required: true, content: json(schema) });

export const openapi = {
  openapi: "3.0.3",
  info: {
    title: "GramSetu API",
    version: "1.0.0",
    description:
      "REST API for GramSetu – schemes, crop prices, announcements, advisories and villager queries.\n\n" +
      "**How to try the protected endpoints**\n" +
      "1. Call `POST /api/auth/login` (demo admin: `admin@gramsetu.in` / `Admin@12345`, role `admin`; " +
      "demo officer: `officer@gramsetu.in` / `Officer@12345`, role `officer`).\n" +
      "2. Copy the `token` from the response.\n" +
      "3. Click **Authorize** (top right) and paste the token. Roles are enforced by the server.",
  },
  servers: [{ url: "/", description: "This server" }],
  tags: [
    { name: "System" }, { name: "Auth" }, { name: "Schemes" }, { name: "Announcements" },
    { name: "Crop prices" }, { name: "Advisories" }, { name: "Queries" }, { name: "Stats" },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Error: { type: "object", properties: { error: { type: "string", example: "Please log in to continue" } } },
      Ok: { type: "object", properties: { ok: { type: "boolean", example: true } } },
      User: {
        type: "object",
        properties: {
          id: { type: "string" }, name: { type: "string" },
          role: { type: "string", enum: ["villager", "admin", "officer"] },
          email: { type: "string", nullable: true }, phone: { type: "string", nullable: true }, village: { type: "string" },
        },
      },
      AuthResult: { type: "object", properties: { token: { type: "string" }, user: ref("User") } },
      Scheme: {
        type: "object",
        properties: {
          id: { type: "string" }, title: { type: "string" }, category: { type: "string", enum: SCHEME_CATEGORIES },
          description: { type: "string" }, eligibility: { type: "string" },
          createdAt: { type: "string", format: "date-time" }, updatedAt: { type: "string", format: "date-time" },
        },
      },
      SchemeInput: {
        type: "object", required: ["title", "category", "description", "eligibility"],
        properties: {
          title: { type: "string", minLength: 3, maxLength: 120, example: "PM-KISAN Support" },
          category: { type: "string", enum: SCHEME_CATEGORIES },
          description: { type: "string", minLength: 10, maxLength: 800, example: "Direct income support for farming families." },
          eligibility: { type: "string", minLength: 3, maxLength: 200, example: "Small & marginal farmers" },
        },
      },
      Announcement: {
        type: "object",
        properties: {
          id: { type: "string" }, title: { type: "string" }, type: { type: "string", enum: ANNOUNCEMENT_TYPES },
          text: { type: "string" }, createdAt: { type: "string", format: "date-time" },
        },
      },
      AnnouncementInput: {
        type: "object", required: ["title", "type", "text"],
        properties: {
          title: { type: "string", minLength: 3, maxLength: 120, example: "Gram Sabha meeting" },
          type: { type: "string", enum: ANNOUNCEMENT_TYPES },
          text: { type: "string", minLength: 5, maxLength: 1000, example: "Monthly meeting this Saturday at the community hall." },
        },
      },
      PriceRow: {
        type: "object",
        properties: {
          id: { type: "string" }, crop: { type: "string" }, market: { type: "string" }, price: { type: "number", description: "₹ per quintal" },
          date: { type: "string", format: "date" }, change: { type: "number", nullable: true, description: "% change vs previous entry" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      PriceEntry: {
        type: "object",
        properties: {
          id: { type: "string" }, crop: { type: "string" }, market: { type: "string" }, price: { type: "number" },
          date: { type: "string", format: "date" }, officerName: { type: "string" }, createdAt: { type: "string", format: "date-time" },
        },
      },
      PriceInput: {
        type: "object", required: ["crop", "market", "price", "date"],
        properties: {
          crop: { type: "string", example: "Paddy", description: `Suggested: ${CROPS.join(", ")}` },
          market: { type: "string", example: "Salem", description: `Suggested: ${MARKETS.join(", ")}` },
          price: { type: "number", example: 2350 },
          date: { type: "string", format: "date", example: "2026-12-06" },
        },
      },
      Advisory: {
        type: "object",
        properties: {
          id: { type: "string" }, title: { type: "string" }, message: { type: "string" },
          officerName: { type: "string" }, createdAt: { type: "string", format: "date-time" },
        },
      },
      Query: {
        type: "object",
        properties: {
          id: { type: "string" }, userName: { type: "string" }, village: { type: "string" }, question: { type: "string" },
          status: { type: "string", enum: ["pending", "answered"] }, reply: { type: "string", nullable: true },
          repliedBy: { type: "string" }, repliedAt: { type: "string", format: "date-time" }, createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
  paths: {
    "/api/health": { get: { tags: ["System"], summary: "Health check", responses: { 200: ok("Server is up", { type: "object", properties: { ok: { type: "boolean" }, db: { type: "string", example: "firestore" } } }) } } },
    "/api/meta": {
      get: {
        tags: ["System"], summary: "Dropdown options used by the UI",
        responses: { 200: ok("Option lists", { type: "object", properties: {
          SCHEME_CATEGORIES: { type: "array", items: { type: "string" } }, ANNOUNCEMENT_TYPES: { type: "array", items: { type: "string" } },
          CROPS: { type: "array", items: { type: "string" } }, MARKETS: { type: "array", items: { type: "string" } },
        } }) },
      },
    },

    "/api/auth/register": {
      post: {
        tags: ["Auth"], summary: "Register a villager account",
        requestBody: body({
          type: "object", required: ["name", "identifier", "password", "village"],
          properties: {
            name: { type: "string", example: "Ravi Kumar" },
            identifier: { type: "string", description: "10-digit mobile number or email", example: "9876543210" },
            password: { type: "string", minLength: 8, example: "Village@123" },
            village: { type: "string", example: "Kaveripattinam" },
          },
        }),
        responses: { 201: ok("Account created", ref("AuthResult")), ...errors(400, 409) },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"], summary: "Log in and get a token",
        requestBody: body({
          type: "object", required: ["identifier", "password"],
          properties: {
            identifier: { type: "string", example: "admin@gramsetu.in" },
            password: { type: "string", example: "Admin@12345" },
            role: { type: "string", enum: ["villager", "admin", "officer"], example: "admin" },
          },
        }),
        responses: { 200: ok("Logged in", ref("AuthResult")), ...errors(400, 401, 403, 429) },
      },
    },
    "/api/auth/me": {
      get: { tags: ["Auth"], summary: "Current user", security: secured, responses: { 200: ok("Current user", { type: "object", properties: { user: ref("User") } }), ...errors(401) } },
    },

    "/api/schemes": {
      get: {
        tags: ["Schemes"], summary: "List schemes",
        parameters: [
          { name: "category", in: "query", schema: { type: "string", enum: ["All", ...SCHEME_CATEGORIES] } },
          { name: "q", in: "query", description: "Search text", schema: { type: "string" } },
        ],
        responses: { 200: ok("Schemes (newest first)", { type: "object", properties: { schemes: { type: "array", items: ref("Scheme") } } }) },
      },
      post: { tags: ["Schemes"], summary: "Create a scheme (admin)", security: secured, requestBody: body(ref("SchemeInput")), responses: { 201: ok("Created", { type: "object", properties: { scheme: ref("Scheme") } }), ...errors(400, 401, 403) } },
    },
    "/api/schemes/{id}": {
      put: { tags: ["Schemes"], summary: "Update a scheme (admin)", security: secured, parameters: [idParam], requestBody: body(ref("SchemeInput")), responses: { 200: ok("Updated", { type: "object", properties: { scheme: ref("Scheme") } }), ...errors(400, 401, 403, 404) } },
      delete: { tags: ["Schemes"], summary: "Delete a scheme (admin)", security: secured, parameters: [idParam], responses: { 200: ok("Deleted", ref("Ok")), ...errors(401, 403, 404) } },
    },

    "/api/announcements": {
      get: { tags: ["Announcements"], summary: "List announcements", responses: { 200: ok("Announcements (newest first)", { type: "object", properties: { announcements: { type: "array", items: ref("Announcement") } } }) } },
      post: { tags: ["Announcements"], summary: "Create an announcement (admin)", security: secured, requestBody: body(ref("AnnouncementInput")), responses: { 201: ok("Created", { type: "object", properties: { announcement: ref("Announcement") } }), ...errors(400, 401, 403) } },
    },
    "/api/announcements/{id}": {
      put: { tags: ["Announcements"], summary: "Update an announcement (admin)", security: secured, parameters: [idParam], requestBody: body(ref("AnnouncementInput")), responses: { 200: ok("Updated", { type: "object", properties: { announcement: ref("Announcement") } }), ...errors(400, 401, 403, 404) } },
      delete: { tags: ["Announcements"], summary: "Delete an announcement (admin)", security: secured, parameters: [idParam], responses: { 200: ok("Deleted", ref("Ok")), ...errors(401, 403, 404) } },
    },

    "/api/prices": {
      get: {
        tags: ["Crop prices"], summary: "Latest price per crop + market",
        parameters: [{ name: "crop", in: "query", schema: { type: "string" } }, { name: "market", in: "query", schema: { type: "string" } }],
        responses: { 200: ok("Latest prices", { type: "object", properties: { prices: { type: "array", items: ref("PriceRow") }, updatedAt: { type: "string", nullable: true } } }) },
      },
      post: { tags: ["Crop prices"], summary: "Add a price entry (officer)", security: secured, requestBody: body(ref("PriceInput")), responses: { 201: ok("Created", { type: "object", properties: { entry: ref("PriceEntry") } }), ...errors(400, 401, 403) } },
    },
    "/api/prices/history": {
      get: {
        tags: ["Crop prices"], summary: "Price history (newest first)",
        parameters: [
          { name: "crop", in: "query", schema: { type: "string" } }, { name: "market", in: "query", schema: { type: "string" } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 500, default: 60 } },
        ],
        responses: { 200: ok("History", { type: "object", properties: { entries: { type: "array", items: ref("PriceEntry") } } }) },
      },
    },
    "/api/prices/{id}": {
      put: { tags: ["Crop prices"], summary: "Update a price entry (officer)", security: secured, parameters: [idParam], requestBody: body(ref("PriceInput")), responses: { 200: ok("Updated", { type: "object", properties: { entry: ref("PriceEntry") } }), ...errors(400, 401, 403, 404) } },
      delete: { tags: ["Crop prices"], summary: "Delete a price entry (officer)", security: secured, parameters: [idParam], responses: { 200: ok("Deleted", ref("Ok")), ...errors(401, 403, 404) } },
    },

    "/api/advisories": {
      get: { tags: ["Advisories"], summary: "List farming advisories", responses: { 200: ok("Advisories (newest first)", { type: "object", properties: { advisories: { type: "array", items: ref("Advisory") } } }) } },
      post: {
        tags: ["Advisories"], summary: "Publish an advisory (officer)", security: secured,
        requestBody: body({ type: "object", required: ["title", "message"], properties: { title: { type: "string", example: "Paddy: watch for stem borer" }, message: { type: "string", example: "Install pheromone traps and avoid excess nitrogen this week." } } }),
        responses: { 201: ok("Created", { type: "object", properties: { advisory: ref("Advisory") } }), ...errors(400, 401, 403) },
      },
    },
    "/api/advisories/{id}": {
      delete: { tags: ["Advisories"], summary: "Delete an advisory (officer)", security: secured, parameters: [idParam], responses: { 200: ok("Deleted", ref("Ok")), ...errors(401, 403, 404) } },
    },

    "/api/queries": {
      post: {
        tags: ["Queries"], summary: "Ask a question (villager)", security: secured,
        requestBody: body({ type: "object", required: ["question"], properties: { question: { type: "string", minLength: 5, maxLength: 500, example: "When will the next PM-KISAN installment arrive?" } } }),
        responses: { 201: ok("Created", { type: "object", properties: { query: ref("Query") } }), ...errors(400, 401, 403) },
      },
      get: {
        tags: ["Queries"], summary: "All questions (admin)", security: secured,
        parameters: [{ name: "status", in: "query", schema: { type: "string", enum: ["pending", "answered"] } }],
        responses: { 200: ok("Questions (newest first)", { type: "object", properties: { queries: { type: "array", items: ref("Query") } } }), ...errors(401, 403) },
      },
    },
    "/api/queries/mine": {
      get: { tags: ["Queries"], summary: "My questions (villager)", security: secured, responses: { 200: ok("My questions", { type: "object", properties: { queries: { type: "array", items: ref("Query") } } }), ...errors(401, 403) } },
    },
    "/api/queries/{id}/reply": {
      post: {
        tags: ["Queries"], summary: "Reply to a question (admin)", security: secured, parameters: [idParam],
        requestBody: body({ type: "object", required: ["reply"], properties: { reply: { type: "string", minLength: 2, maxLength: 1000, example: "The next installment is expected this month." } } }),
        responses: { 200: ok("Replied", { type: "object", properties: { query: ref("Query") } }), ...errors(400, 401, 403, 404) },
      },
    },

    "/api/stats": {
      get: {
        tags: ["Stats"], summary: "Dashboard numbers (admin or officer; shape depends on role)", security: secured,
        responses: { 200: ok("Stats", { type: "object", additionalProperties: { type: "integer" }, example: { schemes: 6, announcements: 4, announcementsThisWeek: 2, pendingQueries: 1, totalQueries: 3 } }), ...errors(401, 403) },
      },
    },
  },
};
