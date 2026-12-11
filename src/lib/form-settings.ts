import type { FormSettings } from "@/components/forms/shared";
import { phoneToTel } from "@/lib/format";
import type { SiteSettings } from "@/types/database";

export function toFormSettings(s: SiteSettings): FormSettings {
  return {
    hours: s.opening_hours,
    minLeadDays: s.min_lead_days,
    cakeLeadDays: s.custom_cake_lead_days,
    ordersEnabled: s.orders_enabled,
    phone: s.phone,
    tel: phoneToTel(s.phone),
    email: s.email,
    menuEnabled: s.menu_enabled,
  };
}
