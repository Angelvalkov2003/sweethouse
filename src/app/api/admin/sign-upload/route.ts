import { NextResponse, type NextRequest } from "next/server";
import { checkAdmin } from "@/lib/auth/session";
import { isCloudinaryConfigured, signUpload, type CloudinaryFolder } from "@/lib/cloudinary";

const FOLDERS: Record<string, CloudinaryFolder> = {
  products: "sweethouse/products",
  gallery: "sweethouse/gallery",
  events: "sweethouse/events",
  categories: "sweethouse/categories",
};

/** Signature for admin uploads. Checks the session itself (not only the proxy). */
export async function POST(request: NextRequest) {
  if (!(await checkAdmin())) return NextResponse.json({ error: "Нужен е вход." }, { status: 401 });
  if (!isCloudinaryConfigured) return NextResponse.json({ error: "Cloudinary не е настроен (CLOUDINARY_URL)." }, { status: 503 });
  const folder = FOLDERS[request.nextUrl.searchParams.get("folder") ?? ""];
  if (!folder) return NextResponse.json({ error: "Невалидна папка." }, { status: 400 });
  return NextResponse.json(signUpload(folder), { headers: { "Cache-Control": "no-store" } });
}
