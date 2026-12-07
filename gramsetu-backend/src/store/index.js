import { config, hasFirebaseCredentials } from "../config.js";
import { createFileStore } from "./file.js";
import { createFirestoreStore } from "./firestore.js";

export async function createStore() {
  const wantFirestore = config.dbDriver === "firestore";
  const wantFile = config.dbDriver === "file";

  if (!wantFile && hasFirebaseCredentials()) {
    const store = await createFirestoreStore();
    console.log("[db] Connected to Firebase Cloud Firestore");
    return store;
  }
  if (wantFirestore) {
    throw new Error(
      "DB_DRIVER=firestore but no Firebase credentials found. " +
        "Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON.",
    );
  }
  console.warn("[db] No Firebase credentials found - using local file store (server/data/dev-db.json).");
  console.warn("[db] Add Firebase credentials to .env to save data in Firestore.");
  return createFileStore();
}
