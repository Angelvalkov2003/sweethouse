import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Sweet House – Розовата къща · сладкарница и кафе в Стамболийски";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Open Graph card in brand colours. Fonts are bundled so Cyrillic renders. */
export default async function OpengraphImage() {
  const [yeseva, onest, photo, logo] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/YesevaOne-Regular.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/Onest-Medium.ttf")),
    readFile(join(process.cwd(), "src/assets/og-photo.jpg"), "base64").then((b64) => `data:image/jpeg;base64,${b64}`),
    readFile(join(process.cwd(), "public/brand/logo-horizontal.svg"), "utf8").then(
      (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
    ),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F4E2E9", padding: 48 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            border: "2px solid #D86587",
            padding: 10,
          }}
        >
          <div style={{ flex: 1, display: "flex", border: "2px solid #D86587", padding: "40px 48px", alignItems: "center", gap: 48 }}>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={logo} width={300} height={115} />
              <div style={{ fontFamily: "Yeseva", fontSize: 76, lineHeight: 1.05, color: "#76172D", marginTop: 36 }}>
                Торти по поръчка за всеки повод
              </div>
              <div style={{ fontFamily: "Onest", fontSize: 30, color: "#4A202A", marginTop: 24 }}>
                Сладкарница и кафе в Стамболийски
              </div>
            </div>
            <div
              style={{
                display: "flex",
                width: 330,
                height: 430,
                borderRadius: "165px 165px 0 0",
                border: "2px solid #76172D",
                padding: 8,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={photo} width={310} height={410} style={{ borderRadius: "155px 155px 0 0", objectFit: "cover" }} />
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Yeseva", data: yeseva, style: "normal", weight: 400 },
        { name: "Onest", data: onest, style: "normal", weight: 500 },
      ],
    },
  );
}
