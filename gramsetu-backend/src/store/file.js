// Local JSON-file store used when Firebase credentials are not configured.
// Same interface as the Firestore store, so the routes never know the difference.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export function createFileStore(file = path.resolve(here, "../../data/dev-db.json")) {
  let db = {};
  if (fs.existsSync(file)) {
    try {
      db = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      db = {};
    }
  }
  let writing = Promise.resolve();
  const persist = () => {
    writing = writing.then(async () => {
      await fs.promises.mkdir(path.dirname(file), { recursive: true });
      const tmp = `${file}.tmp`;
      await fs.promises.writeFile(tmp, JSON.stringify(db, null, 2));
      await fs.promises.rename(tmp, file);
    });
    return writing;
  };
  const col = (name) => (db[name] ??= {});
  const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

  return {
    driver: "file",
    async list(name) {
      return Object.entries(col(name)).map(([id, d]) => ({ id, ...clone(d) }));
    },
    async get(name, id) {
      const d = col(name)[id];
      return d ? { id, ...clone(d) } : null;
    },
    async where(name, field, value) {
      return (await this.list(name)).filter((d) => d[field] === value);
    },
    async create(name, data) {
      const id = crypto.randomUUID();
      col(name)[id] = clone(data);
      await persist();
      return { id, ...clone(data) };
    },
    async update(name, id, patch) {
      if (!col(name)[id]) return null;
      col(name)[id] = { ...col(name)[id], ...clone(patch) };
      await persist();
      return { id, ...clone(col(name)[id]) };
    },
    async remove(name, id) {
      if (!col(name)[id]) return false;
      delete col(name)[id];
      await persist();
      return true;
    },
    async flush() {
      await writing;
    },
  };
}
