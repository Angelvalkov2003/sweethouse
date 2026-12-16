import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");
const env = Object.fromEntries(
  readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
    }),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

const existing = await fetch(`${url}/rest/v1/desserts?select=id,slug,name`, { headers }).then((r) => r.json());
if (!Array.isArray(existing)) {
  console.error("Could not read desserts table:", existing);
  process.exit(1);
}

const rows = [
  {
    name: "Тартелети с плодове",
    slug: "dummy-tarteleti",
    description: "Хрупкава основа с крем и сезонни плодове. Подходящи за кафе или подаръчна кутия.",
    weight_label: "около 80 г",
    price_cents: 450,
    price_prefix: null,
    unit: "бр.",
    allergens: ["глутен", "яйца", "мляко"],
    image_url: "/images/tarteleti.webp",
    image_public_id: null,
    sort_order: 10,
    is_visible: true,
    is_orderable: true,
  },
  {
    name: "Любовни бисквитки",
    slug: "dummy-lyubovni",
    description: "Меки бисквитки с декорация по повод. Може да добавим надпис по желание.",
    weight_label: "около 40 г",
    price_cents: 320,
    price_prefix: null,
    unit: "бр.",
    allergens: ["глутен", "яйца", "мляко"],
    image_url: "/images/lyubovni.webp",
    image_public_id: null,
    sort_order: 20,
    is_visible: true,
    is_orderable: true,
  },
  {
    name: "Коледни меденки",
    slug: "dummy-medenki",
    description: "Класически меденки с глазура. Подходящи за подарък или с горещо кафе.",
    weight_label: "около 35 г",
    price_cents: 290,
    price_prefix: null,
    unit: "бр.",
    allergens: ["глутен", "яйца"],
    image_url: "/images/koledni-medenki.webp",
    image_public_id: null,
    sort_order: 30,
    is_visible: true,
    is_orderable: true,
  },
  {
    name: "Десерти на клечка",
    slug: "dummy-sladoledki",
    description: "Кексова смес с крем, оформена като сладолед и залята с шоколад.",
    weight_label: "1 бр.",
    price_cents: 550,
    price_prefix: null,
    unit: "бр.",
    allergens: ["глутен", "яйца", "мляко", "соя"],
    image_url: "/images/koledni-sladoledki.webp",
    image_public_id: null,
    sort_order: 40,
    is_visible: true,
    is_orderable: true,
  },
  {
    name: "Бяла торта парче",
    slug: "dummy-byala-torta",
    description: "Нежно парче бяла торта с кремова декорация. Цена за парче.",
    weight_label: "около 120 г",
    price_cents: 690,
    price_prefix: "от",
    unit: "парче",
    allergens: ["глутен", "яйца", "мляко"],
    image_url: "/images/torta-byala.webp",
    image_public_id: null,
    sort_order: 50,
    is_visible: true,
    is_orderable: true,
  },
  {
    name: "Мини Маус торта",
    slug: "dummy-mini-maus",
    description: "Детска торта с декорация Мини Маус. Пример за каталога — смени с реални десерти.",
    weight_label: "1,2 кг",
    price_cents: 4500,
    price_prefix: "от",
    unit: "бр.",
    allergens: ["глутен", "яйца", "мляко"],
    image_url: "/images/torta-mini-maus.webp",
    image_public_id: null,
    sort_order: 60,
    is_visible: true,
    is_orderable: false,
  },
];

const slugs = new Set(existing.map((r) => r.slug));
const toInsert = rows.filter((r) => !slugs.has(r.slug));

if (toInsert.length === 0) {
  console.log(`Already have ${existing.length} desserts (dummy slugs present). Nothing to insert.`);
  process.exit(0);
}

const res = await fetch(`${url}/rest/v1/desserts`, {
  method: "POST",
  headers,
  body: JSON.stringify(toInsert),
});
const body = await res.json();
if (!res.ok) {
  console.error("Insert failed:", res.status, body);
  process.exit(1);
}
console.log(`Inserted ${body.length} dummy desserts:`);
for (const d of body) console.log(`- ${d.name} (${d.slug})`);
