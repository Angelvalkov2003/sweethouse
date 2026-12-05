import type { SiteSettings } from "@/types/database";

function query(settings: Pick<SiteSettings, "address">) {
  return encodeURIComponent(`Sweet House Розовата къща, ${settings.address}`);
}

/** Link that opens Google Maps (admin can override with an exact maps_url). */
export function mapsLink(settings: Pick<SiteSettings, "address" | "maps_url">): string {
  return settings.maps_url || `https://www.google.com/maps/search/?api=1&query=${query(settings)}`;
}

/** Keyless Google Maps embed, loaded only after the visitor clicks. */
export function mapsEmbed(settings: Pick<SiteSettings, "address">): string {
  return `https://www.google.com/maps?q=${query(settings)}&output=embed`;
}
