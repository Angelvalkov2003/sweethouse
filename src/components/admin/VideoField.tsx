"use client";

import { useId, useState } from "react";
import { heroVideoPoster } from "@/lib/media";
import { uploadVideoToCloudinary, VIDEO_ACCEPT } from "./upload";

/** Banner video picker. Submits `${name}_url` + `${name}_public_id` as hidden inputs. */
export function VideoField({
  name,
  defaultUrl,
  defaultPublicId,
  label = "Видео",
}: {
  name: string;
  defaultUrl: string | null;
  defaultPublicId: string | null;
  label?: string;
}) {
  const id = useId();
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [publicId, setPublicId] = useState(defaultPublicId ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = progress !== null;
  const poster = url ? heroVideoPoster(url, 448) : null;

  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <input type="hidden" name={`${name}_url`} value={url} />
      <input type="hidden" name={`${name}_public_id`} value={publicId} />
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex aspect-video w-56 shrink-0 items-center justify-center overflow-hidden bg-petal">
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt="" className="size-full object-cover" />
          ) : (
            <span className="px-2 text-center text-sm">{url ? "Видео" : "Няма видео"}</span>
          )}
        </div>
        <div className="flex flex-col items-start gap-1">
          <label
            htmlFor={id}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-ui border border-wine px-4 font-semibold text-wine focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-wine"
          >
            {busy ? `Качване… ${progress} %` : url ? "Смени видеото" : "Качи видео"}
            <input
              id={id}
              type="file"
              accept={VIDEO_ACCEPT.join(",")}
              className="sr-only"
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setError(null);
                setProgress(0);
                try {
                  const up = await uploadVideoToCloudinary(file, setProgress);
                  setUrl(up.url);
                  setPublicId(up.public_id);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Качването не успя.");
                } finally {
                  setProgress(null);
                }
              }}
            />
          </label>
          {url && !busy && (
            <button
              type="button"
              className="min-h-11 text-small text-wine underline underline-offset-4"
              onClick={() => {
                setUrl("");
                setPublicId("");
              }}
            >
              Махни видеото
            </button>
          )}
          <p className="max-w-[40ch] text-small text-plum/80">
            MP4, MOV или WebM до 100 MB. Най-добре хоризонтално, 10–30 секунди – върти се без звук. Промяната се записва
            с „Запази“.
          </p>
        </div>
      </div>
      {busy && (
        <progress max={100} value={progress ?? 0} className="mt-3 h-1.5 w-full max-w-md accent-wine" aria-label="Качване на видеото" />
      )}
      {error && (
        <p role="alert" className="mt-2 text-small font-medium text-wine">
          {error}
        </p>
      )}
    </fieldset>
  );
}
