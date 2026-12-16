/**
 * Dump live Supabase content into scripts/.tmp/live-dump.json
 * Uses .env.local (SUPABASE_SERVICE_ROLE_KEY). Not committed.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const envPath = path.join(root, ".env.local");
const env = fs.readFileSync(envPath, "utf8");
const get = (k) => {
  const m = env.match(new RegExp(`^${k}=(.*)$`, "m"));
  return m?.[1]?.trim().replace(/^["']|["']$/g, "");
};

const url = get("NEXT_PUBLIC_SUPABASE_URL");
const key = get("SUPABASE_SERVICE_ROLE_KEY");
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const tables = [
  "site_settings",
  "categories",
  "products",
  "events",
  "gallery_images",
  "highlights",
  "cake_occasions",
  "cake_flavors",
  "faqs",
  "orders",
  "admin_login_attempts",
];

const out = {};
for (const t of tables) {
  // Paginate in case of large tables
  const rows = [];
  let from = 0;
  const page = 1000;
  for (;;) {
    const res = await fetch(`${url}/rest/v1/${t}?select=*`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Range: `${from}-${from + page - 1}`,
        Prefer: "count=exact",
      },
    });
    const data = await res.json();
    if (!res.ok) {
      console.error(t, data);
      process.exit(1);
    }
    if (!Array.isArray(data)) {
      console.error(t, "unexpected", data);
      process.exit(1);
    }
    rows.push(...data);
    if (data.length < page) break;
    from += page;
  }
  out[t] = rows;
  console.error(`${t}: ${rows.length}`);
}

const dir = path.join(root, "scripts", ".tmp");
fs.mkdirSync(dir, { recursive: true });
const dest = path.join(dir, "live-dump.json");
fs.writeFileSync(dest, JSON.stringify(out, null, 2));
console.error(`wrote ${dest}`);
