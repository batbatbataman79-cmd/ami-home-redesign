# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.
## AMI HOME
Сохраняйте композиции девяти референсов и порядок блоков главной. Не меняйте согласованный дизайн без согласования. Данные и коммерческие условия демонстрационные. Не подключайте реальные формы, оплату, рассылку или отслеживание. Сохраняйте noindex и маршруты GitHub Pages. Не публикуйте исходные вложения и артефакты браузера.

Проверяйте типы, линтер, production-сборку и Playwright. Проверяйте все изменённые экраны в диапазоне от 320 до 1920 px, режим уменьшенного движения и навигацию с клавиатуры. Обновляйте PROJECT_STATUS.md, QA_REPORT.md и CHANGELOG.md.

## Витрина и личный кабинет
На главной показывайте восемь хитов в два ряда на широких экранах, ссылку на /hits и четыре комнаты (гостиная, спальня, кухня и кабинет) со ссылкой «Все решения». Сохраняйте единую левую границу страниц, прозрачные фотографии товаров без обрезки, подгрузку каталога кнопкой и только один открытый ответ. Состав и количество предметов в подборке должны соответствовать интерьеру. Заполняйте демозаказ из профиля в памяти страницы.
