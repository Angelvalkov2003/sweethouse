"use client";

import { useRouter } from "next/navigation";
import { useActionState, useId, useState, useTransition } from "react";
import { SortableList } from "@/components/admin/SortableList";
import { DeleteButton, FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { thumb, uploadToCloudinary, type Uploaded } from "@/components/admin/upload";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/fields";
import type { GalleryImage } from "@/types/database";
import { addGalleryImages, deleteGalleryImage, updateGalleryImage } from "../../actions/content";

type Pending = Uploaded & { alt: string };

export function GalleryManager({ images }: { images: GalleryImage[] }) {
  const router = useRouter();
  const inputId = useId();
  const [pending, setPending] = useState<Pending[]>([]);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setMessage(null);
    const list = Array.from(files).slice(0, 20);
    setBusy(list.length);
    for (const f of list) {
      try {
        const up = await uploadToCloudinary(f, "gallery");
        setPending((p) => [...p, { ...up, alt: "" }]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Качването не успя.");
      } finally {
        setBusy((b) => b - 1);
      }
    }
  }

  function saveAll() {
    if (pending.some((p) => !p.alt.trim())) {
      setError("Опиши всяка снимка с няколко думи – това помага на незрящите и на Google.");
      return;
    }
    startSaving(async () => {
      const r = await addGalleryImages(pending.map((p) => ({ url: p.url, public_id: p.public_id, alt: p.alt })));
      if (r.ok) {
        setPending([]);
        setMessage(r.message ?? "Запазено");
        router.refresh();
      } else setError(r.message ?? "Не успяхме да запазим.");
    });
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="upload-h" className="border border-rose/70 bg-white p-5 md:p-6">
        <h2 id="upload-h" className="text-h3">
          Качи снимки
        </h2>
        <p className="mt-1 text-small">
          Можеш да избереш няколко наведнъж. Всяка снимка трябва да има кратко описание. На сайта снимките са във формат 4:5
          (като в Instagram) – друг формат се изрязва от центъра.
        </p>
        <label
          htmlFor={inputId}
          className="mt-4 inline-flex min-h-12 cursor-pointer items-center rounded-ui border border-wine px-5 font-semibold text-wine focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-wine"
        >
          {busy > 0 ? `Качване… (${busy})` : "Избери снимки"}
          <input
            id={inputId}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy > 0}
            onChange={(e) => {
              void onFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-small font-medium text-wine">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="mt-3 text-small font-medium">
            {message}
          </p>
        )}
        {pending.length > 0 && (
          <div className="mt-6 space-y-4">
            {pending.map((p, i) => (
              <div key={p.public_id} className="flex items-end gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(p.url, 160)} alt="" className="aspect-[4/5] w-20 shrink-0 object-cover" />
                <Input
                  wrapperClassName="flex-1"
                  label={`Описание на снимка ${i + 1}`}
                  value={p.alt}
                  maxLength={200}
                  placeholder="напр. Торта с ягоди и бял крем"
                  onChange={(e) => setPending((list) => list.map((x) => (x.public_id === p.public_id ? { ...x, alt: e.target.value } : x)))}
                />
              </div>
            ))}
            <Button onClick={saveAll} disabled={saving || busy > 0}>
              {saving ? "Запазване…" : `Запази снимките (${pending.length})`}
            </Button>
          </div>
        )}
      </section>

      <section aria-labelledby="list-h">
        <h2 id="list-h" className="mb-1 text-h3">
          В галерията ({images.length})
        </h2>
        <p className="mb-3 text-small">Влачи за подредба. Първите осем се показват на началната страница.</p>
        {images.length === 0 ? (
          <p className="border border-dashed border-rose bg-white/60 px-4 py-6 text-small">Още няма снимки. Качи първите отгоре.</p>
        ) : (
          <SortableList
            items={images}
            table="gallery_images"
            label="Снимки в галерията"
            className="border border-rose/70 bg-white"
            render={(img, handle) => <GalleryRow image={img} handle={handle} />}
          />
        )}
      </section>
    </div>
  );
}

function GalleryRow({ image, handle }: { image: GalleryImage; handle: React.ReactNode }) {
  const [state, action] = useActionState<ActionState, FormData>(updateGalleryImage, {});
  return (
    <div className="flex items-start gap-2 border-b border-rose/40 px-2 py-3 last:border-b-0">
      {handle}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb(image.url, 160)} alt="" className="aspect-[4/5] w-20 shrink-0 object-cover" />
      <div className="min-w-0 flex-1">
        <form action={action} className="space-y-2">
          <input type="hidden" name="id" value={image.id} />
          <Input label="Описание" name="alt" defaultValue={image.alt} error={state.errors?.alt} maxLength={200} />
          <Toggle name="is_visible" label="Видима" defaultChecked={image.is_visible} />
          <div className="flex flex-wrap items-center gap-3">
            <SaveButton state={state} className="min-h-11 px-4" />
            <FormMessage state={state.ok ? undefined : state} />
          </div>
        </form>
        <div className="mt-2">
          <DeleteButton action={deleteGalleryImage} hidden={{ id: image.id }} label="Изтрий" confirmText="Снимката ще бъде изтрита." />
        </div>
      </div>
    </div>
  );
}
