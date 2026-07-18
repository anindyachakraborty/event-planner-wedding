/**
 * Seeds Firebase Auth accounts + Firestore starter data for local development
 * and initial setup. Safe to re-run — uses deterministic doc IDs where it
 * matters (events, vendor placeholders) and upserts auth users by email.
 *
 * Usage: npm run seed
 * Requires: a Firebase service account key (see README.md) and a .env.local
 * with your Firebase project's env vars.
 */
import "dotenv/config";
import { readFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function randomPassword() {
  return randomBytes(9).toString("base64url");
}

function loadServiceAccount() {
  const path = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "./service-account.json";
  if (!existsSync(path)) {
    console.error(
      `\nCould not find a Firebase service account key at "${path}".\n` +
        `Download one from Firebase Console -> Project Settings -> Service accounts -> Generate new private key,\n` +
        `save it in the project root (it is already .gitignore'd) as "service-account.json",\n` +
        `or point FIREBASE_SERVICE_ACCOUNT_PATH in .env.local at wherever you saved it.\n`
    );
    process.exit(1);
  }
  return JSON.parse(readFileSync(path, "utf-8"));
}

const usingEmulator = !!process.env.FIRESTORE_EMULATOR_HOST || !!process.env.FIREBASE_AUTH_EMULATOR_HOST;

if (!getApps().length) {
  if (usingEmulator) {
    // The Admin SDK talks to the emulator over plain HTTP and needs no real
    // credentials — just a project ID matching what the client SDK uses.
    initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-planner",
    });
  } else {
    initializeApp({ credential: cert(loadServiceAccount()) });
  }
}

const auth = getAuth();
const db = getFirestore();

interface SeedAccount {
  key: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "member";
  note?: string;
}

async function upsertUser(account: SeedAccount) {
  let uid: string;
  try {
    const existing = await auth.getUserByEmail(account.email);
    uid = existing.uid;
    await auth.updateUser(uid, { password: account.password, displayName: account.name });
  } catch {
    const created = await auth.createUser({
      email: account.email,
      password: account.password,
      displayName: account.name,
    });
    uid = created.uid;
  }
  await db
    .collection("users")
    .doc(uid)
    .set({ name: account.name, email: account.email, role: account.role }, { merge: true });
  return uid;
}

async function main() {
  console.log(
    usingEmulator
      ? "Seeding the Firebase Local Emulator Suite (Auth + Firestore)...\n"
      : "Seeding Firebase Auth users + Firestore profiles...\n"
  );

  const accounts: SeedAccount[] = [
    {
      key: "admin",
      name: process.env.ADMIN_NAME || "Anindya",
      email: process.env.ADMIN_EMAIL || "anindya@planner.local",
      password: process.env.ADMIN_PASSWORD || randomPassword(),
      role: "admin",
    },
    {
      key: "member",
      name: process.env.MEMBER_NAME || "Triparna",
      email: process.env.MEMBER_EMAIL || "triparna@planner.local",
      password: process.env.MEMBER_PASSWORD || randomPassword(),
      role: "member",
    },
    {
      key: "dev",
      name: "Dev Sample Login",
      email: process.env.DEV_LOGIN_EMAIL || "dev@planner.local",
      password: process.env.DEV_LOGIN_PASSWORD || randomPassword(),
      role: "admin",
      note: "FOR LOCAL DEVELOPMENT ONLY — delete this account before sharing the app with anyone.",
    },
  ];

  const uids: Record<string, string> = {};
  for (const account of accounts) {
    uids[account.key] = await upsertUser(account);
  }

  // ---- Events ----
  const events = [
    { id: "engagement", name: "Engagement", type: "engagement", date: "2026-12-26", order: 0, venue: "", description: "The day it all begins." },
    { id: "haldi", name: "Haldi", type: "haldi", date: "2028-01-19", order: 1, venue: "", description: "" },
    { id: "mehendi", name: "Mehendi", type: "mehendi", date: "2028-01-20", order: 2, venue: "", description: "" },
    { id: "wedding", name: "Wedding", type: "wedding", date: "2028-01-21", order: 3, venue: "", description: "The big day." },
    { id: "reception", name: "Reception", type: "reception", date: "2028-01-22", order: 4, venue: "", description: "" },
  ];
  for (const e of events) {
    const { id, ...rest } = e;
    await db.collection("events").doc(id).set(rest, { merge: true });
  }
  console.log(`Seeded ${events.length} events.`);

  // ---- Vendor booking placeholders (one per category, per relevant event) ----
  const weddingCategories = [
    "Venue", "Food Catering", "Makeup Artist", "Wedding Clothes", "Decoration", "Photographer",
    "Videographer", "Mehendi Artist", "DJ", "Lighting", "Transportation", "Flowers", "Jeweler", "Invitation Cards",
  ];
  const engagementCategories = ["Venue", "Food Catering", "Makeup Artist", "Photographer", "Decoration"];

  let vendorCount = 0;
  async function seedVendorPlaceholder(eventId: string, category: string) {
    const docId = `${eventId}-${category.toLowerCase().replace(/\s+/g, "-")}`;
    await db
      .collection("vendors")
      .doc(docId)
      .set(
        {
          vendorName: "",
          category,
          eventId,
          status: "Not Booked",
          advancePaid: 0,
          balanceDue: 0,
          bookingDate: "",
          contractUrl: "",
          contactPerson: "",
          phone: "",
          trialScheduled: "",
          notes: "",
        },
        { merge: true }
      );
    vendorCount++;
  }
  for (const category of weddingCategories) await seedVendorPlaceholder("wedding", category);
  for (const category of engagementCategories) await seedVendorPlaceholder("engagement", category);
  console.log(`Seeded ${vendorCount} vendor booking placeholders.`);

  // ---- Sample tasks ----
  const tasks = [
    { name: "Finalize guest list", description: "", category: "Planning", eventId: "wedding", assignedTo: uids.admin, assignedToName: accounts[0].name, priority: "high", dueDate: "2027-06-01", status: "in_progress" },
    { name: "Book mehendi artist", description: "", category: "Vendors", eventId: "mehendi", assignedTo: uids.member, assignedToName: accounts[1].name, priority: "medium", dueDate: "2027-09-01", status: "not_started" },
    { name: "Choose engagement outfit", description: "", category: "Attire", eventId: "engagement", assignedTo: uids.member, assignedToName: accounts[1].name, priority: "medium", dueDate: "2026-10-01", status: "not_started" },
    { name: "Send save-the-dates", description: "", category: "Invitations", eventId: "wedding", assignedTo: uids.admin, assignedToName: accounts[0].name, priority: "low", dueDate: "2027-11-01", status: "not_started" },
  ];
  for (const t of tasks) await db.collection("tasks").add(t);
  console.log(`Seeded ${tasks.length} sample tasks.`);

  // ---- Dresses ----
  const dresses = [
    { outfitName: "Engagement Lehenga", wearer: "Triparna", store: "", eventId: "engagement", budget: 60000, actualCost: 0, fittingDates: [], status: "idea", notes: "" },
    { outfitName: "Engagement Sherwani", wearer: "Anindya", store: "", eventId: "engagement", budget: 40000, actualCost: 0, fittingDates: [], status: "idea", notes: "" },
    { outfitName: "Wedding Benarasi Saree", wearer: "Triparna", store: "", eventId: "wedding", budget: 150000, actualCost: 0, fittingDates: [], status: "idea", notes: "" },
    { outfitName: "Wedding Sherwani", wearer: "Anindya", store: "", eventId: "wedding", budget: 100000, actualCost: 0, fittingDates: [], status: "idea", notes: "" },
  ];
  for (const d of dresses) await db.collection("dresses").add(d);
  console.log(`Seeded ${dresses.length} dress items.`);

  // ---- Catering ----
  const catering = [
    { dishName: "Paneer Tikka", category: "Starters", eventId: "wedding", tastingDate: "", finalized: false, notes: "" },
    { dishName: "Mutton Rezala", category: "Main Course", eventId: "wedding", tastingDate: "", finalized: false, notes: "" },
    { dishName: "Biryani", category: "Main Course", eventId: "wedding", tastingDate: "", finalized: false, notes: "" },
    { dishName: "Mishti Doi", category: "Dessert", eventId: "wedding", tastingDate: "", finalized: false, notes: "" },
  ];
  for (const c of catering) await db.collection("cateringItems").add(c);
  console.log(`Seeded ${catering.length} catering items.`);

  // ---- Decorations ----
  const decorations = [
    { name: "Floral Mandap", eventId: "wedding", vendor: "", budget: 80000, actualCost: 0, status: "idea", notes: "" },
    { name: "Fairy Light Backdrop", eventId: "engagement", vendor: "", budget: 25000, actualCost: 0, status: "idea", notes: "" },
  ];
  for (const d of decorations) await db.collection("decorations").add(d);
  console.log(`Seeded ${decorations.length} decoration ideas.`);

  // ---- Photo boards ----
  const photoBoards = [
    { title: "Engagement Couple Shoot", eventId: "engagement", imageUrls: [], shotList: ["Ring exchange close-up", "Candid laughter", "Family group photo"], vendorName: "", vendorContact: "", notes: "" },
    { title: "Wedding Ceremony Coverage", eventId: "wedding", imageUrls: [], shotList: ["Varmala exchange", "Saptapadi", "First look"], vendorName: "", vendorContact: "", notes: "" },
  ];
  for (const p of photoBoards) await db.collection("photoBoards").add(p);
  console.log(`Seeded ${photoBoards.length} photo boards.`);

  // ---- Bride/Groom entries ----
  const entries = [
    { personName: "Bride", eventId: "wedding", song: "", props: ["Floral umbrella"], logistics: "Enter from the east gate with bridesmaids.", order: 0 },
    { personName: "Groom", eventId: "wedding", song: "", props: ["Dhol"], logistics: "Baraat entry with dhol procession.", order: 1 },
  ];
  for (const e of entries) await db.collection("entries").add(e);
  console.log(`Seeded ${entries.length} entry plans.`);

  // ---- Budget ----
  // Each family (side) budgets separately: Engagement 3L per house, Wedding 10L per house.
  const budgetEntries = [
    { category: "Engagement Budget", eventId: "engagement", side: "Bride's Family", estimated: 300000, actual: 0, paid: 0, dueDate: "", notes: "" },
    { category: "Engagement Budget", eventId: "engagement", side: "Groom's Family", estimated: 300000, actual: 0, paid: 0, dueDate: "", notes: "" },
    { category: "Wedding Budget", eventId: "wedding", side: "Bride's Family", estimated: 1000000, actual: 0, paid: 0, dueDate: "", notes: "" },
    { category: "Wedding Budget", eventId: "wedding", side: "Groom's Family", estimated: 1000000, actual: 0, paid: 0, dueDate: "", notes: "" },
  ];
  for (const b of budgetEntries) await db.collection("budgetEntries").add(b);
  console.log(`Seeded ${budgetEntries.length} budget lines.`);

  console.log("\n=================== ACCOUNT CREDENTIALS ===================");
  for (const account of accounts) {
    console.log(`\n${account.role.toUpperCase()} — ${account.name}`);
    console.log(`  email:    ${account.email}`);
    console.log(`  password: ${account.password}`);
    if (account.note) console.log(`  NOTE:     ${account.note}`);
  }
  console.log("\n=============================================================");
  console.log("Save these now — passwords are not stored anywhere and will not be shown again.\n");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
