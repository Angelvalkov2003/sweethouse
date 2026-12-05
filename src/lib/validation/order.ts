import { z } from "zod";
import { CAKE_OCCASIONS, EVENT_KINDS } from "@/config/site";
import { isValidBgPhone } from "@/lib/format";

/** Shared by the client forms (react-hook-form) and the server action. */

const name = z.string().trim().min(2, "Напиши името си.").max(120, "Името е твърде дълго.");
const phone = z
  .string()
  .trim()
  .min(1, "Напиши телефон, за да ти се обадим.")
  .refine(isValidBgPhone, "Провери номера: 08… или +359…");
const email = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === "" || z.email().safeParse(v).success, "Провери имейла.");
const consent = z.boolean().refine((v) => v === true, "Нужно е съгласие, за да обработим заявката.");
const note = z.string().trim().max(1000, "До 1000 знака.");
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Избери дата.");
const time = z.string().regex(/^\d{2}:\d{2}$/, "Избери час.");

const meta = {
  /** Honeypot – must stay empty. */
  website: z.string().max(0).optional().default(""),
  /** Timestamp (ms) when the form was rendered – used for the minimum fill time. */
  startedAt: z.number().int().positive(),
};

export const contactShape = { name, phone, email, consent, note };

export const menuOrderSchema = z.object({
  type: z.literal("menu"),
  items: z
    .array(
      z.object({
        id: z.string().min(1).max(64),
        quantity: z.number().int().min(1).max(50),
        // Display fallbacks only; prices are re-read from the database on the server.
        name: z.string().max(200),
        price_cents: z.number().int().nonnegative().nullable(),
        unit: z.string().max(20),
      }),
    )
    .min(1, "Поръчката е празна.")
    .max(40),
  pickupDate: date,
  pickupTime: time,
  ...contactShape,
  ...meta,
});

export const imageRefSchema = z.object({
  url: z.string().url().startsWith("https://res.cloudinary.com/"),
  public_id: z.string().min(1).max(300),
});

export const cakeOrderSchema = z.object({
  type: z.literal("custom_cake"),
  occasion: z.enum(CAKE_OCCASIONS, { message: "Избери повод." }),
  forWhom: z.string().trim().max(120),
  servings: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "Напиши брой парчета (число).")
    .refine((v) => Number(v) >= 1 && Number(v) <= 300, "Между 1 и 300 парчета."),
  flavor: z.string().trim().max(200),
  inscription: z.string().trim().max(60, "Надписът е до 60 знака."),
  design: z.string().trim().max(1500, "До 1500 знака."),
  referenceImages: z.array(imageRefSchema).max(3, "До 3 снимки."),
  pickupDate: date,
  pickupTime: time,
  ...contactShape,
  ...meta,
});

export const eventInquirySchema = z.object({
  type: z.literal("event"),
  kind: z.enum(EVENT_KINDS, { message: "Избери вид събитие." }),
  eventDate: date,
  guests: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "Напиши брой гости (число).")
    .refine((v) => Number(v) >= 1 && Number(v) <= 200, "Между 1 и 200 гости."),
  age: z.string().trim().max(60),
  ...contactShape,
  ...meta,
});

export const orderSchema = z.discriminatedUnion("type", [menuOrderSchema, cakeOrderSchema, eventInquirySchema]);

export type MenuOrderInput = z.input<typeof menuOrderSchema>;
export type CakeOrderInput = z.input<typeof cakeOrderSchema>;
export type EventInquiryInput = z.input<typeof eventInquirySchema>;
export type OrderInput = z.output<typeof orderSchema>;

export type SubmitResult =
  | { ok: true; number: string; saved: boolean }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export const MAX_REFERENCE_BYTES = 5 * 1024 * 1024;
export const REFERENCE_FORMATS = ["jpg", "jpeg", "png", "webp"] as const;
