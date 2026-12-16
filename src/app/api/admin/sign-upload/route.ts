import { NextResponse, type NextRequest } from "next/server";
import { checkAdmin } from "@/lib/auth/session";
import { isCloudinaryConfigured, signUpload, VIDEO_FORMATS, type CloudinaryFolder } from "@/lib/cloudinary";

const FOLDERS: Record<string, CloudinaryFolder> = {
  products: "sweethouse/products",
  gallery: "sweethouse/gallery",
  events: "sweethouse/events",
  categories: "sweethouse/categories",
  highlights: "sweethouse/highlights",
  hero: "sweethouse/hero",
  cakes: "sweethouse/cakes",
  desserts: "sweethouse/desserts",
};

/** Signature for admin uploads. Checks the session itself (not only the proxy). */
export async function POST(request: NextRequest) {
  if (!(await checkAdmin())) return NextResponse.json({ error: "Нужен е вход." }, { status: 401 });
  if (!isCloudinaryConfigured) return NextResponse.json({ error: "Cloudinary не е настроен (CLOUDINARY_URL)." }, { status: 503 });
  const folder = FOLDERS[request.nextUrl.searchParams.get("folder") ?? ""];
  if (!folder) return NextResponse.json({ error: "Невалидна папка." }, { status: 400 });
  const video = request.nextUrl.searchParams.get("type") === "video";
  if (video && folder !== "sweethouse/hero") return NextResponse.json({ error: "Видео се качва само за банера." }, { status: 400 });
  return NextResponse.json(signUpload(folder, video ? { allowed_formats: VIDEO_FORMATS } : {}), {
    headers: { "Cache-Control": "no-store" },
  });
}
