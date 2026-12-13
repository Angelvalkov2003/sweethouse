"use client";

import { useActionState, useState } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { VideoField } from "@/components/admin/VideoField";
import { Input, Textarea } from "@/components/ui/fields";
import type { SiteSettings } from "@/types/database";
import { saveSettings } from "../../actions/content";

const DAYS = ["Понеделник", "Вторник", "Сряда", "Четвъртък", "Петък", "Събота", "Неделя"];

export function SettingsForm({ settings: s }: { settings: SiteSettings }) {
  const [state, action] = useActionState<ActionState, FormData>(saveSettings, {});
  const e = state.errors ?? {};
  const [closed, setClosed] = useState<Record<number, boolean>>(
    Object.fromEntries(s.opening_hours.map((h) => [h.day, h.closed])),
  );
  const hoursFor = (day: number) => s.opening_hours.find((h) => h.day === day) ?? { open: "08:00", close: "20:00", closed: false };

  return (
    <form action={action} className="space-y-8">
      <Section title="Начална страница">
        <p className="-mt-2 text-small">
          Банерът е най-горе на сайта. Ако има видео, то се върти без звук, а снимката се показва, докато видеото зареди.
          Без видео и без снимка банерът показва вградените снимки на салона (телефон и компютър).
        </p>
        <VideoField name="hero_video" label="Видео за банера" defaultUrl={s.hero_video_url} defaultPublicId={s.hero_video_public_id} />
        {e.hero_video && <p className="text-small font-medium text-wine">{e.hero_video}</p>}
        <ImageField
          folder="hero"
          name="hero_image"
          label="Снимка за банера"
          wide
          defaultUrl={s.hero_image_url}
          defaultPublicId={s.hero_image_public_id}
          hint="Широка (хоризонтална) снимка. По желание."
        />
        {e.hero_image && <p className="text-small font-medium text-wine">{e.hero_image}</p>}
        <Input
          label="Заглавие на акцентите"
          name="highlights_title"
          defaultValue={s.highlights_title}
          maxLength={60}
          placeholder="Акценти на седмицата"
          hint="Над слайдъра с акценти, напр. „Акценти на седмицата“ или „Този месец“. Самите акценти са в раздел „Акценти“."
          error={e.highlights_title}
        />
        <Input
          label="Заглавие на „Поръчай за вкъщи“"
          name="quick_title"
          defaultValue={s.quick_title}
          maxLength={60}
          placeholder="Поръчай за вкъщи"
          hint="Под акцентите се показват продуктите с отметка „На началната страница“ (раздел „Меню“). Без такива продукти блокът не се показва."
          error={e.quick_title}
        />
        <Textarea
          label="Текст под заглавието"
          name="quick_intro"
          optional
          rows={2}
          maxLength={240}
          defaultValue={s.quick_intro ?? ""}
          placeholder="Добави каквото искаш, избери кога да го вземеш от сладкарницата – ще ти се обадим, за да потвърдим."
          error={e.quick_intro}
        />
      </Section>

      <Section title="Страници">
        <Toggle
          name="menu_enabled"
          label="Показвай страница „Меню“"
          hint="Когато е изключено, „Меню“ го няма в навигацията и страницата не се отваря. Продуктите за поръчка пак се показват на началната страница."
          defaultChecked={s.menu_enabled}
        />
      </Section>

      <Section title="Промоция">
        <Toggle name="promo_enabled" label="Показвай промоцията" hint="Лента най-горе и блок на началната страница." defaultChecked={s.promo_enabled} />
        <Input label="Текст" name="promo_text" defaultValue={s.promo_text ?? ""} placeholder="Торта на деня + кафе за 5 €" hint="Ако завършва със „за 5 €“, цената се показва голяма." />
        <Input label="Стикер" name="promo_sticker" defaultValue={s.promo_sticker ?? ""} maxLength={8} placeholder="5 €" hint="Кратко – до 8 знака. Празно = без стикер." />
      </Section>

      <Section title="Заявки">
        <Toggle name="orders_enabled" label="Приемай онлайн заявки" hint="Когато е изключено, формите показват телефона." defaultChecked={s.orders_enabled} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Минимум дни за поръчка от менюто" name="min_lead_days" type="number" min={0} max={60} defaultValue={s.min_lead_days} error={e.min_lead_days} />
          <Input label="Минимум дни за торта по поръчка" name="custom_cake_lead_days" type="number" min={0} max={90} defaultValue={s.custom_cake_lead_days} error={e.custom_cake_lead_days} />
        </div>
        <p className="text-small">Вкусовете за торти са в раздел „Торти“.</p>
      </Section>

      <Section title="Работно време">
        <div className="divide-y divide-rose/40">
          {DAYS.map((name, i) => {
            const day = i + 1;
            const h = hoursFor(day);
            return (
              <fieldset key={day} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[9rem_1fr_1fr_auto]">
                <legend className="sr-only">{name}</legend>
                <span className="font-medium">{name}</span>
                <label className="flex min-h-11 items-center gap-2 text-small sm:order-last">
                  <input
                    type="checkbox"
                    name={`closed_${day}`}
                    defaultChecked={h.closed}
                    onChange={(ev) => setClosed((c) => ({ ...c, [day]: ev.target.checked }))}
                    className="size-5 accent-wine"
                  />
                  Почивен
                </label>
                <label className="text-small">
                  <span className="sr-only">{name} – от</span>
                  <input type="time" name={`open_${day}`} defaultValue={h.open} disabled={closed[day]} className="min-h-11 w-full rounded-ui border border-plum/40 bg-white px-3 disabled:opacity-50" />
                </label>
                <label className="text-small">
                  <span className="sr-only">{name} – до</span>
                  <input type="time" name={`close_${day}`} defaultValue={h.close} disabled={closed[day]} className="min-h-11 w-full rounded-ui border border-plum/40 bg-white px-3 disabled:opacity-50" />
                </label>
                {e[`hours_${day}`] && <p className="col-span-full text-small font-medium text-wine">{e[`hours_${day}`]}</p>}
              </fieldset>
            );
          })}
        </div>
      </Section>

      <Section title="Контакти">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Телефон" name="phone" defaultValue={s.phone} error={e.phone} />
          <Input
            label="Имейл на сайта"
            name="email"
            type="email"
            defaultValue={s.email}
            hint="Показва се на сайта (office…). Поръчките отиват на CONTACT_EMAIL / ORDERS_EMAIL в Vercel."
            error={e.email}
          />
        </div>
        <Input label="Адрес" name="address" defaultValue={s.address} error={e.address} />
        <Input label="Линк към Google Maps" name="maps_url" optional defaultValue={s.maps_url ?? ""} placeholder="https://maps.app.goo.gl/…" hint="Точният линк от „Сподели“ в Google Maps." error={e.maps_url} />
        <Textarea label="Паркиране" name="parking_note" optional rows={2} defaultValue={s.parking_note ?? ""} />
      </Section>

      <Section title="Доставки">
        <Input
          label="Заглавие"
          name="delivery_title"
          defaultValue={s.delivery_title}
          maxLength={80}
          placeholder="Доставки и срокове"
          error={e.delivery_title}
        />
        <Textarea
          label="Текст"
          name="delivery_text"
          optional
          rows={6}
          maxLength={4000}
          defaultValue={s.delivery_text ?? ""}
          placeholder={"Къде доставяме, срокове за изработка, как се взема поръчката…\nПразно = страницата и линкът във футъра са скрити."}
          error={e.delivery_text}
        />
      </Section>

      <Section title="Социални мрежи">
        <Input label="Instagram" name="instagram_url" optional defaultValue={s.instagram_url ?? ""} error={e.instagram_url} />
        <Input label="Facebook" name="facebook_url" optional defaultValue={s.facebook_url ?? ""} error={e.facebook_url} />
        <Input
          label="TikTok"
          name="tiktok_url"
          optional
          defaultValue={s.tiktok_url ?? ""}
          placeholder="https://www.tiktok.com/@…"
          error={e.tiktok_url}
        />
      </Section>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-rose/60 bg-petal px-4 py-3 sm:mx-0">
        <SaveButton state={state} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 border border-rose/70 bg-white p-5 md:p-6">
      <legend className="px-1 font-display text-h3 text-wine">{title}</legend>
      {children}
    </fieldset>
  );
}
