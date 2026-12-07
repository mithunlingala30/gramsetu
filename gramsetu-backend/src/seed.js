import { pathToFileURL } from "node:url";
import { createStore } from "./store/index.js";
import { hashPassword } from "./auth.js";

const env = process.env;
const iso = (daysAgo, hour = 9) => {
  const d = new Date(Date.now() - daysAgo * 864e5);
  d.setUTCHours(hour, 30, 0, 0);
  return d.toISOString();
};

export async function seedStaff(store) {
  const staff = [
    { name: "Selvi (Panchayat Admin)", role: "admin", email: env.SEED_ADMIN_EMAIL || "admin@gramsetu.in", pw: env.SEED_ADMIN_PASSWORD || "Admin@12345" },
    { name: "Dr. Kumar (Agriculture Officer)", role: "officer", email: env.SEED_OFFICER_EMAIL || "officer@gramsetu.in", pw: env.SEED_OFFICER_PASSWORD || "Officer@12345" },
  ];
  const created = [];
  for (const s of staff) {
    const email = s.email.toLowerCase();
    if ((await store.where("users", "identifier", email)).length) continue;
    await store.create("users", {
      name: s.name, role: s.role, identifier: email, email, phone: null, village: "Kaveripattinam",
      passwordHash: hashPassword(s.pw), createdAt: new Date().toISOString(),
    });
    created.push({ role: s.role, email, password: s.pw });
  }
  return created;
}

export async function seedSampleData(store) {
  if ((await store.list("schemes")).length === 0) {
    const schemes = [
      ["PM-KISAN Support", "Farmers", "Direct income support of ₹6,000 per year for eligible farming families.", "Small & marginal farmers"],
      ["Crop Insurance Scheme", "Farmers", "Financial protection against crop loss due to natural calamities.", "All notified crop growers"],
      ["Women Enterprise Fund", "Women", "Low-interest support for rural women starting local businesses.", "Women aged 18–55"],
      ["Rural Student Scholarship", "Students", "Education assistance for students from farming households.", "Class 9 to university"],
      ["Senior Pension Yojana", "Elderly", "Monthly pension support for elderly citizens in rural areas.", "Residents aged 60+"],
      ["Micro Irrigation Grant", "Farmers", "Subsidy for drip and sprinkler irrigation equipment.", "Land-owning farmers"],
    ];
    for (const [i, [title, category, description, eligibility]] of schemes.entries()) {
      await store.create("schemes", { title, category, description, eligibility, createdAt: iso(10 - i), updatedAt: iso(10 - i) });
    }
  }
  if ((await store.list("announcements")).length === 0) {
    const items = [
      ["Water supply maintenance", "Water", "Water supply in Ward 2 and Ward 3 will be paused tomorrow from 10:00 AM to 1:00 PM for pipeline maintenance.", 0],
      ["Gram Sabha meeting", "Meeting", "All residents are invited to the monthly Gram Sabha at the community hall this Saturday. Please bring your village ID.", 2],
      ["Scheduled power interruption", "Electricity", "Power supply will be interrupted on Friday between 9:00 AM and 12:00 PM for transformer servicing.", 4],
      ["Free soil testing camp", "Event", "Agriculture officers will conduct free soil testing at the panchayat office. Bring a sample from your field.", 6],
    ];
    for (const [title, type, text, d] of items) await store.create("announcements", { title, type, text, createdAt: iso(d, 8) });
  }
  if ((await store.list("prices")).length === 0) {
    const base = [
      ["Paddy", "Kaveripattinam", [2290, 2305, 2270, 2310, 2330, 2295, 2350]],
      ["Tomato", "Hosur", [1770, 1790, 1810, 1760, 1800, 1768, 1840]],
      ["Groundnut", "Krishnagiri", [6285, 6270, 6300, 6250, 6240, 6286, 6210]],
      ["Ragi", "Dharmapuri", [3650, 3640, 3660, 3655, 3670, 3651, 3680]],
      ["Onion", "Salem", [2170, 2180, 2150, 2160, 2140, 2166, 2120]],
    ];
    for (const [crop, market, series] of base) {
      for (const [i, price] of series.entries()) {
        const daysAgo = series.length - 1 - i;
        await store.create("prices", { crop, market, price, date: iso(daysAgo).slice(0, 10), createdAt: iso(daysAgo), officerName: "Dr. Kumar" });
      }
    }
  }
  if ((await store.list("advisories")).length === 0) {
    await store.create("advisories", { title: "Paddy: watch for stem borer", message: "Check paddy fields for dead hearts. Install pheromone traps and avoid excess nitrogen this week.", officerName: "Dr. Kumar", createdAt: iso(1) });
  }
}

// Run directly: `npm run seed`
// (pathToFileURL makes this work on Windows too)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const store = await createStore();
  const created = await seedStaff(store);
  await seedSampleData(store);
  if (store.flush) await store.flush();
  if (created.length) {
    console.log("Created staff accounts:");
    for (const c of created) console.log(`  ${c.role.padEnd(8)} ${c.email}  /  ${c.password}`);
  } else console.log("Staff accounts already exist - nothing changed.");
  console.log("Done.");
  process.exit(0);
}
