"use client";

export interface Uploaded {
  url: string;
  public_id: string;
  width: number;
  height: number;
}

export const ADMIN_MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

/** Uploads one file straight to Cloudinary with a signature from /api/admin/sign-upload. */
export async function uploadToCloudinary(file: File, folder: "products" | "gallery" | "events" | "categories"): Promise<Uploaded> {
  if (!ACCEPT.includes(file.type)) throw new Error("Само JPG, PNG или WebP.");
  if (file.size > ADMIN_MAX_BYTES) throw new Error("Снимката е над 10 MB.");
  const signRes = await fetch(`/api/admin/sign-upload?folder=${folder}`, { method: "POST" });
  const sign = await signRes.json();
  if (!signRes.ok) throw new Error(sign.error ?? "Качването не успя.");
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", sign.apiKey);
  body.append("timestamp", String(sign.timestamp));
  body.append("signature", sign.signature);
  body.append("folder", sign.folder);
  body.append("allowed_formats", sign.allowedFormats);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, { method: "POST", body });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? "Качването не успя.");
  return { url: json.secure_url, public_id: json.public_id, width: json.width, height: json.height };
}

export function thumb(url: string, w = 240, h = 320) {
  return url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/c_fill,w_${w},h_${h},f_auto,q_auto/`) : url;
}
