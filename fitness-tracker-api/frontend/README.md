# Fitness Tracker — frontend

React 19 + TypeScript + Vite + SCSS Modules. SPA для API `fitness-tracker-api`.

## Команды

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc -b && vite build -> dist/
npm run lint       # oxlint
npm test           # jest (24 suites, 107 тестов)
npm run test:watch # jest --watch
npm run test:audit # аудит-тесты: часть падает намеренно (найденные дефекты)
npm run test:all   # обычные тесты + аудит
npm run test:visual        # playwright visual regression (14 скриншотов)
npm run test:visual:update # перегенерировать эталоны
npm run test:visual:report # открыть HTML-отчёт
```

Vite проксирует `/api/**` на бэкенд http://localhost:8088 (см. `vite.config.ts`),
поэтому CORS не требуется.

## Структура

Feature-based: код сгруппирован по предметным областям.

```
src/
  app/            корневой компонент и маршруты
  components/
    common/       Layout, Brand, LanguageSwitcher, ToastProvider, ...
    ui/           Button, Badge, Field, Modal, PageHeader, StatCard, ...
  features/
    auth/         AuthContext, LoginPage
    dashboard/    DashboardPage
    workouts/     WorkoutsPage, WorkoutTypeIcon
    media/        MediaPage
    profile/      ProfilePage
  services/api/   fetch-клиент и кэш запросов
  i18n/           провайдер локализации и переводы
  styles/         глобальные SCSS-токены, миксины и утилиты
  test/           setup и общие хелперы Jest
  types/          типы API
  utils/          форматирование, cn
e2e/visual/       Playwright visual regression + эталоны
```

Каждый компонент лежит в папке со своим именем и содержит компонент, его стили
и Jest-тесты:

```
Button/
  Button.tsx
  Button.module.scss
  Button.test.tsx
  index.ts        # реэкспорт для чистых импортов
```

Импорт компонента — по папке, через алиас `@`:

```ts
import { Button } from '@/components/ui/Button'
```

## Стили

- Только SCSS Modules; Tailwind не используется.
- Все цвета, отступы, радиусы, тени, размеры и длительности анимаций — в
  `src/styles/abstracts/_variables.scss`.
- Миксины (card, focus-ring, truncate, адаптивность) — в
  `src/styles/abstracts/_mixins.scss`.
- Токены и миксины автоматически доступны в каждом модуле
  (`vite.config.ts` → `css.preprocessorOptions.scss.additionalData`).

## Тесты

Jest + Testing Library + jsdom. Конфигурация — `jest.config.cjs`,
общий setup — `src/test/setup.ts`, хелперы (`renderWithProviders`,
`createQueryResult`, `createAuthValue`) — `src/test/utils.tsx`.

```bash
npm test
```

## Аудит-тесты

Отдельный набор «тестов-требований» в `audit/`: они проверяют ожидаемое
поведение и намеренно падают там, где приложение ещё не соответствует
требованию. Это результат аудита, а не ошибки в тестах.

```bash
npm run test:audit        # 24 теста: 20 падают (дефекты), 4 проходят
npm run test:audit:watch  # watch-режим
npm run test:all          # сначала обычный набор, затем аудит
```

Список всех найденных дефектов с ожидаемым и фактическим поведением —
в `audit/README.md`. Основной `npm test` остаётся зелёным: аудит запускается
своим конфигом `jest.audit.config.cjs` и не входит в `roots` обычного Jest.

## Визуальные тесты (Playwright)

Отдельный набор скриншот-тестов в реальном Chromium: `e2e/visual/`.
Он поднимает собранное приложение (`vite preview`) и сравнивает пиксели с
эталонами в `e2e/visual/visual.spec.ts-snapshots/`.

```bash
npm run test:visual        # сравнить с эталонами
npm run test:visual:update # обновить эталоны после осознанных изменений UI
npm run test:visual:report # HTML-отчёт с diff-картинками
```

Что покрыто (desktop 1440×900 + mobile 390×844): логин, дашборд, список
тренировок, модалка создания тренировки, профиль, пустая медиатека и галерея
(14 снимков).

Детерминизм:

- API полностью замокан через `page.route()` — фиксированные пользователи,
  тренировки и медиа, без реального бэкенда.
- `page.clock.setFixedTime()` фиксирует «сегодня» и относительные даты.
- Анимации отключены (`animations: disabled`, `reducedMotion: reduce`), шрифт
  Manrope подключён локально через `@fontsource`, а не с Google Fonts.
- Токен и язык кладутся в `localStorage` до загрузки страницы.

Важно: эталоны зависят от платформы (в имени файла `-win32.png`). Windows и
Linux рендерят шрифты по-разному, поэтому для CI эталоны нужно генерировать в
Linux-контейнере (`mcr.microsoft.com/playwright`) или обновлять отдельно.

## Маршруты

| URL          | Страница         |
| ------------ | ---------------- |
| `/`          | Вход/регистрация |
| `/dashboard` | Дашборд          |
| `/workouts`  | Тренировки       |
| `/media`     | Медиа            |
| `/profile`   | Профиль          |

Deep-link'и обрабатывает `SpaForwardController` на бэкенде (forward на
`index.html`), старые `*.html`-адреса редиректятся на новые.

## Авторизация

JWT хранится в `localStorage` (`token`, `refreshToken`). Все запросы идут через
`src/services/api/client.ts`: он подставляет `Authorization: Bearer`, при 401
один раз пробует refresh (single-flight) и уведомляет приложение событием
`auth:expired`, если сессию восстановить не удалось.

## Языки

`ru` / `en` / `zh`, ключ `app_lang` в `localStorage`. Переводы —
`src/i18n/translations.ts`, провайдер — `src/i18n/I18nProvider`.
