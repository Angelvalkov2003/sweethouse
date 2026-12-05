import type { OpeningHoursDay } from "@/types/database";

export const TIME_ZONE = "Europe/Sofia";

const DAY_NAMES = ["", "понеделник", "вторник", "сряда", "четвъртък", "петък", "събота", "неделя"];
const DAY_SHORT = ["", "пн", "вт", "ср", "чт", "пт", "сб", "нд"];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** Current date/time parts in Europe/Sofia. */
export function sofiaNow(date: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekdayMap: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  return {
    isoDate: `${get("year")}-${get("month")}-${get("day")}`,
    day: weekdayMap[get("weekday")] ?? 1,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function dayOfWeek(isoDate: string): number {
  const d = new Date(`${isoDate}T12:00:00Z`).getUTCDay();
  return d === 0 ? 7 : d;
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function dayHours(hours: OpeningHoursDay[], day: number): OpeningHoursDay | undefined {
  const h = hours.find((x) => x.day === day);
  return h && !h.closed ? h : undefined;
}

export interface OpenStatus {
  isOpen: boolean;
  /** e.g. "Отворено днес до 20:00" or "Затворено · отваряме утре в 08:00" */
  label: string;
}

export function getOpenStatus(hours: OpeningHoursDay[], date: Date = new Date()): OpenStatus {
  const now = sofiaNow(date);
  const today = dayHours(hours, now.day);
  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (now.minutes >= open && now.minutes < close) {
      return { isOpen: true, label: `Отворено днес до ${today.close}` };
    }
    if (now.minutes < open) {
      return { isOpen: false, label: `Затворено · отваряме днес в ${today.open}` };
    }
  }
  for (let i = 1; i <= 7; i++) {
    const day = ((now.day - 1 + i) % 7) + 1;
    const next = dayHours(hours, day);
    if (next) {
      const when = i === 1 ? "утре" : `в ${DAY_NAMES[day]}`;
      return { isOpen: false, label: `Затворено · отваряме ${when} в ${next.open}` };
    }
  }
  return { isOpen: false, label: "Затворено" };
}

/** Compact human summary. All days equal → one line. */
export function hoursSummary(hours: OpeningHoursDay[]): { label: string; value: string }[] {
  const sorted = [...hours].sort((a, b) => a.day - b.day);
  const key = (h: OpeningHoursDay) => (h.closed ? "closed" : `${h.open}-${h.close}`);
  const groups: { from: number; to: number; h: OpeningHoursDay }[] = [];
  for (const h of sorted) {
    const last = groups[groups.length - 1];
    if (last && key(last.h) === key(h) && last.to === h.day - 1) last.to = h.day;
    else groups.push({ from: h.day, to: h.day, h });
  }
  if (groups.length === 1 && groups[0].from === 1 && groups[0].to === 7) {
    const h = groups[0].h;
    return [{ label: "Всеки ден", value: h.closed ? "почивен" : `${h.open} – ${h.close}` }];
  }
  return groups.map((g) => ({
    label: g.from === g.to ? capitalize(DAY_NAMES[g.from]) : `${capitalize(DAY_SHORT[g.from])} – ${DAY_SHORT[g.to]}`,
    value: g.h.closed ? "почивен ден" : `${g.h.open} – ${g.h.close}`,
  }));
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Earliest allowed pickup date (Sofia time) given lead days. */
export function minPickupDate(leadDays: number, date: Date = new Date()): string {
  return addDays(sofiaNow(date).isoDate, Math.max(0, leadDays));
}

/** Checks that a pickup date/time falls within opening hours and respects lead days. */
export function validatePickup(
  hours: OpeningHoursDay[],
  isoDate: string,
  time: string,
  leadDays: number,
  now: Date = new Date(),
): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "Избери дата.";
  if (!/^\d{2}:\d{2}$/.test(time)) return "Избери час.";
  const earliest = minPickupDate(leadDays, now);
  if (isoDate < earliest) {
    return leadDays === 0 ? "Датата не може да е в миналото." : `Най-ранната възможна дата е ${earliest.split("-").reverse().join(".")}.`;
  }
  if (isoDate > addDays(earliest, 365)) return "Избери дата до една година напред.";
  const h = dayHours(hours, dayOfWeek(isoDate));
  if (!h) return "В този ден сме затворени.";
  const m = toMinutes(time);
  if (m < toMinutes(h.open) || m > toMinutes(h.close) - 15) return `Избери час между ${h.open} и ${h.close}.`;
  if (isoDate === sofiaNow(now).isoDate && m <= sofiaNow(now).minutes + 60) return "Избери час поне един час напред.";
  return null;
}

export function openingHoursSpecification(hours: OpeningHoursDay[]) {
  const names = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return hours
    .filter((h) => !h.closed)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${names[h.day]}`,
      opens: h.open,
      closes: h.close,
    }));
}

export function hoursForDay(hours: OpeningHoursDay[], isoDate: string): OpeningHoursDay | undefined {
  return dayHours(hours, dayOfWeek(isoDate));
}
