# URALDOMA — правила для всех агентов

## Перед работой
1. Проверь обновления через `git fetch origin main`. Сверь `origin/main`, открытые PR и локальные изменения. Не включай чужие правки в коммит.
2. Читай задачи только через Студию. Агентам разрешено только чтение задач. Не создавай задачи, не меняй статусы и не веди журнал в `specs/05-tasks.md`.
3. Для дат, сроков и расписаний используй часовой пояс `Europe/Moscow`.
4. Сверь требования с `specs/02-spec.md`, дизайн с `specs/03-design.md` и `design-system/README.md`. О противоречиях сообщи в ответе.
5. Применяй стандарт NikitOS «AI-Ready сайт» с учётом раздела «Исключения» спецификации. Для вёрстки и текста используй `website-web-dev`, Главред и Типограф.

## Публикация через website-publish
1. Проверь репозиторий `nikalimp/URALDOMA`, права `ADMIN`, паспорт `publish.json` и работу проверок GitHub Actions.
2. До правок создай ветку `claude/<задача>` от свежей `origin/main`. Проверь изменения и состав коммита.
3. Все изменения, включая документацию, данные и настройки, публикуй только через PR в `main`. Отправляй только свою ветку. Запрещены прямые push и записи через API в `main` и `master`, force push и ручная выкладка на хостинг.
4. Дождись успешного `check` перед слиянием. Исправляй ошибки в той же ветке. После слияния проверь GitHub Actions и адреса из `publish.json`.

## Контент
- Все факты о клиенте живут в `src/content/*.ts` и `content/blog/*.md`. Из них же генерируются страницы, JSON-LD (`src/lib/schema.ts`), `llms.txt` (`src/lib/llms.ts`) и `sitemap.xml`. Один факт — одно место.
- Факты (цены, сроки, цифры, отзывы, регалии, клиенты) берутся только из `specs/00-brief.md` и материалов клиента. Нет факта — `TODO(клиент): что нужно`. Никогда не выдумывай.
- Первый абзац каждой страницы — прямой ответ на её главный вопрос (поле `answer`).
- Новая страница = маршрут в `src/app` + JSON-LD + строка в `src/app/sitemap.ts` + ссылка в `src/lib/llms.ts`, если страница важна для нейросетей.

## Дизайн-система
- Токены живут в `design-system/tokens.json` — копии tokens.json из артефакта дизайн-системы. `src/app/tokens.css` собирается из него сам (`npm run tokens`, перед dev и build) — руками не править.
- Цвет в вёрстке — только токеном (`text-earth`, `hover:text-on-brand`, `text-on-photo/90`, `from-scrim/50`). HEX, `rgb()`, `text-white`, `bg-black/…` и палитра Tailwind в `src/` валят `npm run check`.
- Кегли — только шкала дизайн-системы: `t-display`, `t-title`, `t-statement`, `t-lead`, `text-body`, `text-small`, `caps`. Один экран — одна мысль, без бегущих строк и эффектов (03-design §9).
- Сетка, радиусы и мелкий текст — тоже токенами: `Container`/`Grid`/`Section`, `rounded-card`/`rounded-pill`, `text-caps`/`text-tech`.
- Нужен новый токен — сначала правка дизайн-системы (артефакт), потом копия tokens.json и `npm run tokens`.
- Логотип — только `Logo`/`Monogram` из `src/components/logo.tsx` (контуры из `design-system/logo/*.svg`, цвет — токен текста). Картинками и шрифтом знак не ставим.

## Команды
```bash
npm install
npm run dev        # http://localhost:3010
npm run build      # статический сайт в out/ (перед сборкой сам запускается типограф)
npm run check      # сборка + проверка: нет TODO, домен задан, geo-check ≥ 8/10 без P1, цвета только из токенов
npm run tokens     # design-system/tokens.json → src/app/tokens.css
npm run icons      # design-system/logo + токены → фавикон, apple-icon, logo.png (после смены знака или цветов)
```

## Нельзя
- Подключать Google Fonts, внешние CDN и скрипты, которые блокируются в РФ.
- Прятать текст за JavaScript: весь контент — в HTML.
- Размечать в JSON-LD то, чего нет на странице (рейтинги, отзывы, цены).
- Деплоить с проваленным `npm run check`.
