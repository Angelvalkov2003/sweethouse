"use client";

import { useId, useState } from "react";
import { thumb, uploadToCloudinary } from "./upload";

/** Single image picker for admin forms. Submits image_url + image_public_id as hidden inputs. */
export function ImageField({
  folder,
  defaultUrl,
  defaultPublicId,
  label = "Снимка",
}: {
  folder: "products" | "events" | "categories";
  defaultUrl: string | null;
  defaultPublicId: string | null;
  label?: string;
}) {
  const id = useId();
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [publicId, setPublicId] = useState(defaultPublicId ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <input type="hidden" name="image_url" value={url} />
      <input type="hidden" name="image_public_id" value={publicId} />
      <div className="flex items-end gap-4">
        <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden bg-petal">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb(url)} alt="" className="size-full object-cover" />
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
          <p className="text-small text-plum/80">Промяната се записва с „Запази“.</p>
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
