@AGENTS.md

# Sweet House – Розовата къща

Сайт на сладкарница и кафе в Стамболийски. Next.js 16 (App Router, TS strict), Tailwind v4, Supabase, Cloudinary, Resend, Vercel (fra1).

## Git – задължително
- Комити и push САМО като `Angelvalkov2003` / `angel4o2003@abv.bg`, зададено с `git config --local` (никога `--global`).
- Remote: `https://Angelvalkov2003@github.com/Angelvalkov2003/sweethouse.git`, клон `main`.
- Преди всеки push: `git config user.email` и `gh auth status`. Ако активният акаунт не е Angelvalkov2003 → `gh auth switch -u Angelvalkov2003`. Ако не може да се потвърди или Git иска вход с друг акаунт – спри и питай.
- Никога `git push --force` без изрично разрешение. Работи върху `origin/main`, не презаписвай чужди комити.
- Комитите са на английски (conventional commits).

## Тайни
- Ключове само в `.env.local` (gitignored) и във Vercel. `.env.example` – същите имена, празни стойности.
- Преди всеки комит: `git diff --cached` – да няма ключове. Не комитвай `.env.local`, `snimki/`, `sweethouse-claude-code-prompt.md`.
- `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDINARY_URL`, `RESEND_API_KEY`, `ADMIN_*` – само в сървърен код (`import "server-only"`, `src/lib/server-env.ts`), никога с `NEXT_PUBLIC_`.
- Проверка на историята: `git log -p | grep -E "re_|cloudinary://|eyJ|sb_"`.

## База данни
- Единствен файл: `supabase/database.sql` – изтрива и създава всичко наново (с seed данни). Никога папка с миграции.
- Промяна в схемата → в същия комит обнови `src/types/database.ts`, seed данните и fallback-а в `src/config/site.ts`.
- Сайтът трябва да работи и без Supabase ключове (fallback към `src/config/site.ts`).

## Съдържание
- Целият интерфейс е на български. Без измислени факти: само данните от клиента; липсващото се попълва от админа.
- Без scraping от Instagram/Facebook; стокови снимки никога не се представят като техни продукти.
- Цените се пазят в центове (евро); показват се с `formatPrice` (`src/lib/format.ts`).

## Дизайн токени (`src/app/globals.css`, `@theme`)
- Цветове (само тези): white (фон на страниците), petal `#F4E2E9` (студено розово: меки ленти, плейсхолдъри, футърът), blush `#EEAAC3`, rose `#D86587` (линии/акцент), wine `#76172D` (заглавия, бутони), plum `#4A202A` (текст). Без тъмни/топли плътни фонове на публичния сайт (plum не е фон).
- Шрифтове: Yeseva One (заглавия), Onest (текст), кирилица.
- Снимки: само 4:5 портрет – форматът, в който снимат за Instagram (`Photo` в `src/components/ui/Photo.tsx`), без арки и закръгляне; най-много три на ред. Изключение: широкият банер на началната страница.
- Начало: банер „витрина“ (`HomeHero.tsx`, стилове `.sh-hero*`) – голямо заглавие на два реда, вторият стъпва върху портретната снимка (видео/снимка от админа → „Настройки“, иначе `hero-phone`) на `petal` стена; бялата торта е малка закачена снимка → слайдър „Акценти“ (таблица `highlights`) → останалите секции.
- Подпис: панделката (`Bow`, `public/brand/bow.png`) под заглавията, `.panel` (двойна rose линия, буазери), `.cornice`, `.leader` в менюто.
- Мобилното меню се плъзга отдясно наляво (`Header.tsx`).
- Стикер с отлепен ъгъл – само за промоцията. Фокус: 2 px контур wine с отстъп; зони за докосване ≥ 44 px.
- Подробно: `docs/design-plan.md`.

## Забранено (шаблонен/AI дизайн)
- надписи С ГЛАВНИ БУКВИ над заглавия; дума от заглавието в курсив/друг цвят;
- номерация 01/02/03 (освен трите стъпки на поръчката);
- еднакви заоблени карти със сива сянка, градиентни петна, glassmorphism;
- fade-in/slide-up на всяка секция, hover анимации на всичко;
- „→“ в бутоните, емоджи в интерфейса;
- клишета („светът на сладките изкушения“), Lorem ipsum;
- тъмна тема.

## Команди
- `npm run dev` · `npm run build` · `npm run lint` · `npx tsc --noEmit`
- `node scripts/prepare-assets.mjs` – снимки от `snimki/` → `public/images/*.webp` и иконите от логото.

## Структура
- `src/app/(site)/` – публичните страници (ISR, `revalidate = 3600`).
- `src/app/admin/` – панел (`(panel)/`, `login/`, `actions/`); защитен от `src/proxy.ts` + `requireAdmin()`.
- `src/app/actions/orders.ts` – `submitOrder` (honeypot, ≥3 s, 5/час на IP, запис → имейл).
- `src/app/api/` – подписване на качвания в Cloudinary.
- `src/components/{ui,layout,site,menu,forms,admin,brand}`.
- `src/lib/` – data (public/admin), auth (jose JWT, бисквитка `sh_admin`), email, hours (Europe/Sofia), validation (zod).
- `src/config/site.ts` – бизнес данни и стойности по подразбиране.
- `public/brand/` – логата (SVG); `brand-source/` – оригиналните EPS.

## Next.js 16
- `proxy.ts` вместо middleware; `params`/`searchParams` са Promise; виж `node_modules/next/dist/docs/` преди нов API.
- След промяна от админа: `revalidatePath("/", "layout")`.
