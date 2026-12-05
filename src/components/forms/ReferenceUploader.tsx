"use client";

import { useId, useState } from "react";
import { MAX_REFERENCE_BYTES } from "@/lib/validation/order";

export interface UploadedRef {
  url: string;
  public_id: string;
}

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

/** Up to 3 inspiration photos, uploaded straight to Cloudinary with a server-made signature. */
export function ReferenceUploader({
  value,
  onChange,
  max = 3,
  error,
}: {
  value: UploadedRef[];
  onChange: (v: UploadedRef[]) => void;
  max?: number;
  error?: string;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setMessage(null);
    const room = max - value.length;
    const list = Array.from(files).slice(0, room);
    if (files.length > room) setMessage(`Може до ${max} снимки.`);
    const ok: UploadedRef[] = [];
    setBusy(true);
    try {
      for (const file of list) {
        if (!ACCEPT.includes(file.type)) {
          setMessage("Само снимки JPG, PNG или WebP.");
          continue;
        }
        if (file.size > MAX_REFERENCE_BYTES) {
          setMessage("Всяка снимка трябва да е до 5 MB.");
          continue;
        }
        const signRes = await fetch("/api/uploads/sign", { method: "POST" });
        const sign = await signRes.json();
        if (!signRes.ok) {
          setMessage(sign.error ?? "Качването не успя.");
          break;
        }
        const body = new FormData();
        body.append("file", file);
        body.append("api_key", sign.apiKey);
        body.append("timestamp", String(sign.timestamp));
        body.append("signature", sign.signature);
        body.append("folder", sign.folder);
        body.append("allowed_formats", sign.allowedFormats);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, { method: "POST", body });
        const json = await res.json();
        if (!res.ok) {
          setMessage("Качването не успя. Опитай с друга снимка.");
          continue;
        }
        ok.push({ url: json.secure_url, public_id: json.public_id });
      }
    } catch {
      setMessage("Качването не успя. Провери връзката.");
    } finally {
      setBusy(false);
    }
    if (ok.length) onChange([...value, ...ok].slice(0, max));
  }

  return (
    <fieldset>
      <legend className="mb-1 text-[0.95rem] font-medium tracking-[0.01em] text-wine">
        Снимки-вдъхновение <span className="font-normal text-plum/65">(по желание, до {max})</span>
      </legend>
      <p id={`${id}-hint`} className="mb-3 text-small text-plum/80">
        JPG, PNG или WebP, до 5 MB всяка.
      </p>
      <ul className="flex flex-wrap gap-3">
        {value.map((img, i) => (
          <li key={img.public_id} className="relative">
            <div className="arch h-28 w-20 bg-blush">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url.replace("/upload/", "/upload/c_fill,w_160,h_224,f_auto,q_auto/")} alt={`Снимка ${i + 1}`} className="size-full object-cover" />
            </div>
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v.public_id !== img.public_id))}
              className="mt-1 min-h-11 text-small text-wine underline underline-offset-4"
            >
              Махни <span className="sr-only">снимка {i + 1}</span>
            </button>
          </li>
        ))}
        {value.length < max && (
          <li>
            <label
              htmlFor={id}
              className="flex h-28 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-t-full border border-dashed border-rose text-center transition-colors hover:border-wine hover:bg-blush/20 text-small text-wine focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-wine"
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                +
              </span>
              {busy ? "Качване…" : "Добави"}
              <input
                id={id}
                type="file"
                accept={ACCEPT.join(",")}
                multiple
                className="sr-only"
                aria-describedby={`${id}-hint`}
                disabled={busy}
                onChange={(e) => {
                  void upload(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </li>
        )}
      </ul>
      {(message || error) && (
        <p role="alert" className="mt-2 text-small font-medium text-wine">
          {message || error}
        </p>
      )}
    </fieldset>
  );
}
