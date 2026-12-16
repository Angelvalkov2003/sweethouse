import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { isCloudinaryConfigured } from "./server-env";

export type CloudinaryFolder =
  | "sweethouse/products"
  | "sweethouse/gallery"
  | "sweethouse/events"
  | "sweethouse/orders"
  | "sweethouse/categories"
  | "sweethouse/highlights"
  | "sweethouse/cakes"
  | "sweethouse/desserts"
  | "sweethouse/hero";

export const IMAGE_FORMATS = "jpg,jpeg,png,webp";
export const VIDEO_FORMATS = "mp4,mov,webm";

let configured = false;
function client() {
  if (!configured) {
    // Reads CLOUDINARY_URL from the environment.
    cloudinary.config({ secure: true });
    configured = true;
  }
  return cloudinary;
}

export { isCloudinaryConfigured };

/** Signature for a direct browser → Cloudinary upload into one folder. */
export function signUpload(folder: CloudinaryFolder, extra: Record<string, string> = {}) {
  const c = client();
  const cfg = c.config();
  const timestamp = Math.round(Date.now() / 1000);
  const params: Record<string, string | number> = {
    folder,
    timestamp,
    allowed_formats: IMAGE_FORMATS,
    ...extra,
  };
  const signature = c.utils.api_sign_request(params, cfg.api_secret as string);
  return {
    cloudName: cfg.cloud_name as string,
    apiKey: cfg.api_key as string,
    timestamp,
    signature,
    folder,
    allowedFormats: params.allowed_formats as string,
    ...extra,
  };
}

export async function deleteImage(publicId: string | null | undefined, resourceType: "image" | "video" = "image") {
  if (!publicId || !isCloudinaryConfigured) return;
  try {
    await client().uploader.destroy(publicId, { invalidate: true, resource_type: resourceType });
  } catch (e) {
    console.error("[cloudinary] delete failed", publicId, e);
  }
}

/** Confirms an uploaded file exists in the expected folder and is within limits. */
export async function verifyUpload(
  publicId: string,
  folder: CloudinaryFolder,
  maxBytes: number,
): Promise<{ ok: true; url: string } | { ok: false }> {
  if (!publicId.startsWith(`${folder}/`)) return { ok: false };
  try {
    const r = await client().api.resource(publicId);
    if (r.bytes > maxBytes || !["jpg", "jpeg", "png", "webp"].includes(r.format)) {
      await deleteImage(publicId);
      return { ok: false };
    }
    return { ok: true, url: r.secure_url as string };
  } catch {
    return { ok: false };
  }
}
