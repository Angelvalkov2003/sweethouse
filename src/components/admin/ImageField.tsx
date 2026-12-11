"use client";

import { useId, useState } from "react";
import { thumb, uploadToCloudinary, type UploadFolder } from "./upload";

/** Single image picker for admin forms. Submits `${name}_url` + `${name}_public_id` as hidden inputs. */
export function ImageField({
  folder,
  defaultUrl,
  defaultPublicId,
  label = "Снимка",
  name = "image",
  hint = "Снимките на сайта са във формат 4:5 (като в Instagram).",
  wide = false,
}: {
  folder: Exclude<UploadFolder, "gallery">;
  defaultUrl: string | null;
  defaultPublicId: string | null;
  label?: string;
  name?: string;
  hint?: string;
  /** Preview as a wide banner instead of the 4:5 photo. */
  wide?: boolean;
}) {
  const id = useId();
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [publicId, setPublicId] = useState(defaultPublicId ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <input type="hidden" name={`${name}_url`} value={url} />
      <input type="hidden" name={`${name}_public_id`} value={publicId} />
      <div className="flex flex-wrap items-end gap-4">
        <div className={`flex shrink-0 items-center justify-center overflow-hidden bg-petal ${wide ? "aspect-video w-56" : "aspect-[4/5] w-28"}`}>
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={wide ? thumb(url, 448, 252) : thumb(url)} alt="" className="size-full object-cover" />
          ) : (
            <span className="px-2 text-center text-sm">Няма снимка</span>
          )}
        </div>
        <div className="flex flex-col items-start gap-1">
          <label
            htmlFor={id}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-ui border border-wine px-4 font-semibold text-wine focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-wine"
          >
            {busy ? "Качване…" : url ? "Смени снимката" : "Качи снимка"}
            <input
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setError(null);
                setBusy(true);
                try {
                  const up = await uploadToCloudinary(file, folder);
                  setUrl(up.url);
                  setPublicId(up.public_id);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Качването не успя.");
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          {url && (
            <button
              type="button"
              className="min-h-11 text-small text-wine underline underline-offset-4"
              onClick={() => {
                setUrl("");
                setPublicId("");
              }}
            >
              Махни снимката
            </button>
          )}
          <p className="max-w-[36ch] text-small text-plum/80">
            {hint} Промяната се записва с „Запази“.
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-small font-medium text-wine">
          {error}
        </p>
      )}
    </fieldset>
  );
}
