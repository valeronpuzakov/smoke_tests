# Конвертер E2E Автоматизация

Фреймворк на Playwright + TypeScript для тестирования сайтов-конвертеров.

## Поддерживаемые сайты
- `ssyoutube` — https://en.ssyoutube.com/
- `downloadtik` — https://downloadtik.to/

## Запуск тестов
1. `npm install`
2. `npx playwright install`
3. `TARGET_SITE=ssyoutube npx playwright test --project=chromium --config=playwright.config.ts tests/ssyoutube.spec.ts`
4. `TARGET_SITE=downloadtik npx playwright test --project=chromium --config=playwright.config.ts tests/downloadtik.spec.ts`

## Окружение
- `TARGET_SITE` — `ssyoutube` | `downloadtik`

## Структура
- `pages/` — паттерн Page Object
- `tests/` — end-to-end сценарии
