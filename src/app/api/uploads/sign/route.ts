import { NextResponse } from "next/server";
import { isCloudinaryConfigured, signUpload } from "@/lib/cloudinary";
import { currentIpHash, memoryRateLimit } from "@/lib/security";

/** Public signature for inspiration photos in the custom cake form (folder sweethouse/orders only). */
export async function POST() {
  if (!isCloudinaryConfigured) {
    return NextResponse.json({ error: "Качването на снимки не е настроено." }, { status: 503 });
  }
  const ip = await currentIpHash();
  if (!memoryRateLimit(`upload:${ip}`, 12, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ error: "Твърде много качвания. Опитай по-късно." }, { status: 429 });
  }
  return NextResponse.json(signUpload("sweethouse/orders"), {
    headers: { "Cache-Control": "no-store" },
  });
}
