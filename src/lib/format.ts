const priceFormatter = new Intl.NumberFormat("bg-BG", { style: "currency", currency: "EUR" });

/** 500 → "5,00 €" */
export function formatPrice(cents: number): string {
  return priceFormatter.format(cents / 100);
}

/** Price label for the menu: "от 5,00 €" or "Цена при запитване". */
export function priceLabel(cents: number | null, prefix?: string | null): string {
  if (cents === null || cents === undefined) return "Цена при запитване";
  return [prefix?.trim(), formatPrice(cents)].filter(Boolean).join(" ");
}

export function orderNumber(id: number | string): string {
  return `SH-${id}`;
}

/** "0885 299 977" → "+359885299977" */
export function phoneToTel(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+359${digits.slice(1)}`;
  return digits;
}

/** Normalises Bulgarian mobile/landline numbers for storage: "+359 88 …" / "088…" → "0885299977". */
export function normalizeBgPhone(input: string): string {
  const compact = input.replace(/[\s\-().]/g, "");
  if (compact.startsWith("+359")) return `0${compact.slice(4)}`;
  if (compact.startsWith("00359")) return `0${compact.slice(5)}`;
  return compact;
}

export function isValidBgPhone(input: string): boolean {
  const n = normalizeBgPhone(input);
  return /^0\d{8,9}$/.test(n);
}

const dateFormatter = new Intl.DateTimeFormat("bg-BG", { day: "numeric", month: "long", timeZone: "Europe/Sofia" });
const shortDateFormatter = new Intl.DateTimeFormat("bg-BG", { day: "2-digit", month: "2-digit", timeZone: "Europe/Sofia" });
const dateTimeFormatter = new Intl.DateTimeFormat("bg-BG", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Sofia",
});
const weekdayFormatter = new Intl.DateTimeFormat("bg-BG", { weekday: "long", timeZone: "Europe/Sofia" });

/** "2026-12-12" → "12 декември" */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate.slice(0, 10)}T12:00:00Z`));
}

/** "2026-12-12" → "12.12" */
export function formatShortDate(isoDate: string): string {
  return shortDateFormatter.format(new Date(`${isoDate.slice(0, 10)}T12:00:00Z`)).replace(/\.$/, "");
}

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

export function formatWeekday(isoDate: string): string {
  return weekdayFormatter.format(new Date(`${isoDate.slice(0, 10)}T12:00:00Z`));
}

export function formatTime(time: string | null): string {
  return time ? time.slice(0, 5) : "";
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
    н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh",
    щ: "sht", ъ: "a", ь: "y", ю: "yu", я: "ya",
  };
  return input
    .toLowerCase()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}

export function pluralBg(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}
