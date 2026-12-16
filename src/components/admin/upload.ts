"use client";

export interface Uploaded {
  url: string;
  public_id: string;
  width: number;
  height: number;
}

export type UploadFolder = "products" | "gallery" | "events" | "categories" | "highlights" | "hero" | "cakes" | "desserts";

export const ADMIN_MAX_BYTES = 10 * 1024 * 1024;
/** Cloudinary's limit for a single (non-chunked) video upload on the free plan. */
export const ADMIN_MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];
export const VIDEO_ACCEPT = ["video/mp4", "video/quicktime", "video/webm"];

async function sign(folder: UploadFolder, type: "image" | "video") {
  const res = await fetch(`/api/admin/sign-upload?folder=${folder}${type === "video" ? "&type=video" : ""}`, { method: "POST" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Качването не успя.");
  return json as { cloudName: string; apiKey: string; timestamp: number; signature: string; folder: string; allowedFormats: string };
}

function body(file: File, s: Awaited<ReturnType<typeof sign>>) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", s.apiKey);
  fd.append("timestamp", String(s.timestamp));
  fd.append("signature", s.signature);
  fd.append("folder", s.folder);
  fd.append("allowed_formats", s.allowedFormats);
  return fd;
}

/** Uploads one file straight to Cloudinary with a signature from /api/admin/sign-upload. */
export async function uploadToCloudinary(file: File, folder: UploadFolder): Promise<Uploaded> {
  if (!ACCEPT.includes(file.type)) throw new Error("Само JPG, PNG или WebP.");
  if (file.size > ADMIN_MAX_BYTES) throw new Error("Снимката е над 10 MB.");
  const s = await sign(folder, "image");
  const res = await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`, { method: "POST", body: body(file, s) });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? "Качването не успя.");
  return { url: json.secure_url, public_id: json.public_id, width: json.width, height: json.height };
}

/** Video upload with progress (0–100), so a large file doesn't look stuck. */
export async function uploadVideoToCloudinary(file: File, onProgress: (percent: number) => void): Promise<Uploaded> {
  if (!VIDEO_ACCEPT.includes(file.type)) throw new Error("Само MP4, MOV или WebM.");
  if (file.size > ADMIN_MAX_VIDEO_BYTES) throw new Error("Видеото е над 100 MB. Скъси го или го експортирай с по-ниско качество.");
  const s = await sign("hero", "video");
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${s.cloudName}/video/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let json: { secure_url?: string; public_id?: string; width?: number; height?: number; error?: { message?: string } } = {};
      try {
        json = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && json.secure_url && json.public_id) {
        resolve({ url: json.secure_url, public_id: json.public_id, width: json.width ?? 0, height: json.height ?? 0 });
      } else reject(new Error(json.error?.message ?? "Качването не успя."));
    };
    xhr.onerror = () => reject(new Error("Връзката прекъсна. Опитай отново."));
    xhr.send(body(file, s));
  });
}

/** Admin preview in the site's 4:5 photo format. */
export function thumb(url: string, w = 240, h = Math.round((w * 5) / 4)) {
  return url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/c_fill,w_${w},h_${h},f_auto,q_auto/`) : url;
}
