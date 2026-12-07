import fs from "node:fs";
import { createRequire } from "node:module";
import { config } from "../config.js";

const require = createRequire(import.meta.url);

export async function createFirestoreStore() {
  const admin = require("firebase-admin");
  if (!admin.apps.length) {
    let credential;
    if (config.firebaseJson) {
      credential = admin.credential.cert(JSON.parse(config.firebaseJson));
    } else {
      credential = admin.credential.cert(JSON.parse(fs.readFileSync(config.firebaseKeyFile, "utf8")));
    }
    admin.initializeApp({ credential });
  }
  const db = admin.firestore();
  db.settings({ ignoreUndefinedProperties: true });

  const shape = (doc) => ({ id: doc.id, ...doc.data() });

  return {
    driver: "firestore",
    async list(name) {
      const snap = await db.collection(name).get();
      return snap.docs.map(shape);
    },
    async get(name, id) {
      const doc = await db.collection(name).doc(id).get();
      return doc.exists ? shape(doc) : null;
    },
    async where(name, field, value) {
      const snap = await db.collection(name).where(field, "==", value).get();
      return snap.docs.map(shape);
    },
    async create(name, data) {
      const ref = await db.collection(name).add(data);
      return { id: ref.id, ...data };
    },
    async update(name, id, patch) {
      const ref = db.collection(name).doc(id);
      const doc = await ref.get();
      if (!doc.exists) return null;
      await ref.update(patch);
      return shape(await ref.get());
    },
    async remove(name, id) {
      const ref = db.collection(name).doc(id);
      const doc = await ref.get();
      if (!doc.exists) return false;
      await ref.delete();
      return true;
    },
  };
}
