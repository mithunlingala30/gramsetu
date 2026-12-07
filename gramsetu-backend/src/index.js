import { config } from "./config.js";
import { createStore } from "./store/index.js";
import { createApp } from "./app.js";
import { seedStaff, seedSampleData } from "./seed.js";

let store;
try {
  store = await createStore();
} catch (err) {
  console.error("\n[db] Could not start the database:", err.message);
  console.error("[db] Fix the Firebase settings in .env, or set DB_DRIVER=file to use a local JSON file instead.\n");
  process.exit(1);
}

// Dev convenience: first run creates demo staff accounts + sample data.
// In production run `npm run seed` yourself once (and change the passwords).
if (!config.isProd) {
  try {
    const created = await seedStaff(store);
    await seedSampleData(store);
    for (const c of created) console.log(`[seed] ${c.role} login: ${c.email} / ${c.password}`);
  } catch (err) {
    console.error("\n[seed] Could not read/write the database:", err.message);
    if (store.driver === "firestore") {
      console.error("[seed] In the Firebase console open Build -> Firestore Database and click 'Create database' (once),");
      console.error("[seed] and check that serviceAccountKey.json belongs to the same project. Or set DB_DRIVER=file in .env.\n");
    }
    process.exit(1);
  }
}

createApp(store).listen(config.port, () => {
  console.log(`GramSetu API running on http://localhost:${config.port}  (db: ${store.driver})`);
  console.log(`Swagger UI (API docs):  http://localhost:${config.port}/api-docs`);
});
