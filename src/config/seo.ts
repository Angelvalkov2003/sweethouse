import { SITE, SITE_NAME, SITE_SHORT_NAME } from "@/config/site";

/**
 * SEO-only copy (title, description, JSON-LD). Not shown as page body text.
 * Tuned for: сладкарница, сладкарница + град, Sweet House / sweethouse, Розовата къща.
 */
export const SEO = {
  titleDefault: `Сладкарница в ${SITE.city} | ${SITE_NAME}`,
  description:
    `Сладкарница и кафе Sweet House – Розовата къща в ${SITE.city}, ${SITE.region}. ` +
    "Торти по поръчка, бенто торти, авторски десерти, кафе и bubble tea. " +
    `${SITE.streetAddress}.`,
  keywords: [
    "сладкарница",
    `сладкарница ${SITE.city}`,
    `сладкарница в ${SITE.city}`,
    "сладкарница Пловдив",
    "сладкарница Пазарджик",
    "Sweet House",
    "Sweethouse",
    "sweethouse",
    "Sweet House Стамболийски",
    "Розовата къща",
    "Розовата къща Стамболийски",
    "торти по поръчка",
    `торти по поръчка ${SITE.city}`,
    "бенто торта",
    "детска торта",
    "торта за рожден ден",
    "кафе Стамболийски",
  ],
  alternateNames: [
    SITE_SHORT_NAME,
    "Sweethouse",
    "sweethouse",
    "Розовата къща",
    "Sweet House Розовата къща",
    `Сладкарница ${SITE_SHORT_NAME}`,
    `Сладкарница Розовата къща`,
  ],
  areaServed: [SITE.city, "Пловдив", "Пазарджик", "Пловдивска област"],
} as const;
