# CONTORTUS — компактная зимняя визитка

Официальная страница [contortus.space](https://contortus.space/) в формате короткой link-in-bio визитки: профиль, пять основных площадок, ряд «Обо мне / Контакты», промокод Starvell, заказ разработки и компактный footer. Это намеренно **не лендинг**: длинных hero-, promo- и контентных глав в исходной странице нет.

Проект статический и не требует сборки или runtime-зависимостей. HTML, CSS, JavaScript, WOFF2-шрифты, SVG и изображения хранятся локально.

## Состав страницы

1. Аватар, имя, короткое bio и теги Roblox / CS2 / Minecraft.
2. Пять ссылок в исходном порядке: **Telegram → Kick → TikTok → Донат → Discord**.
3. Одна двухколоночная строка действий: **Обо мне / Контакты**.
4. Компактный золотой Starvell-блок с промокодом `CONTORTUS`.
5. Отдельная небольшая карточка разработчика `@mglochKa`.
6. «Поделиться», пауза движения, переключатель темы и copyright.

Дополнительные ссылки и `sections` появляются только если владелец явно добавит их через конфиг или редактор.

## Возможности

- самостоятельные dark/light-палитры, системная тема до первого выбора и сохранение предпочтения;
- многоярусный SVG-лес, сугробы, иней, гирлянда и ненавязчивый Canvas-снег;
- одна короткая entrance-последовательность, отзывчивые hover/focus/active-состояния, лёгкий tilt на fine pointer;
- кликабельный аватар с коротким снеговым burst;
- доступные модальные окна с deep links, focus trap, `Escape`, backdrop и корректной browser history;
- копирование промокода и email с selection fallback и честным failure-сообщением;
- Web Share API с clipboard fallback;
- полноценная статическая визитка без JavaScript и при недоступном `config.json`;
- живой редактор, JSON import/export и автономный HTML-файл для `file://`;
- локальные шрифты, Open Graph 1200×630, PWA manifest, SVG favicon и Apple/PWA-иконки;
- production-only аналитика владельца без запросов с localhost, preview и standalone `file://`.

Правила визуального языка и motion описаны в [`BRAND.md`](BRAND.md).

## Локальный запуск

Главная открывается напрямую через `file://` со статическим контентом. Для загрузки `config.json` и работы редактора нужен HTTP-сервер:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

- визитка — `http://localhost:4173/`;
- редактор — `http://localhost:4173/editor.html`.

`npm install` и build-команды не нужны.

## Маршруты

| Путь | Назначение |
| --- | --- |
| `/` | Компактная визитка |
| `/editor.html` | Визуальный редактор; закрыт от индексации в `robots.txt` |
| `/selected.html` | Существующая независимая страница выбранных заявок |
| `/jackpots.html`, `/jackpots/` | Существующая механика «Скин дня» и её изображения |
| `/sitemap.xml`, `/robots.txt`, `/.well-known/security.txt` | SEO и контакты безопасности |

Служебные страницы не импортируют CSS/JS главной и сохраняют собственное поведение.

## Конфигурация

`config.json` дополняет уже полный статический HTML, а не заменяет его обязательным сетевым запросом. Поддерживаются:

- `name`, `bio`, `avatar`, `tags`;
- `links[]` с `title`, `subtitle`, `url`, `icon` либо `action: "about" | "contacts"`;
- пользовательская иконка `iconImg` при `icon: "link"`;
- необязательные каталоги `sections[]`;
- `seo.title`, `seo.description`;
- поля редактора `background`, `theme` и `i18n`.

Внешние ссылки рендерятся в `#primary-links` в порядке массива; действия с существующей `#modal-<action>` — в `#action-links`. CSS `order` не используется, поэтому визуальный и клавиатурный порядок совпадают. Пустые bio/tags/группы ссылок скрываются.

Пользовательские строки вставляются через `textContent`. Для ссылок разрешены `https:`, `http:` и `mailto:`, для изображений — безопасные HTTP(S), локальные/data/blob URL и встроенные asset-map данные. При HTTP-ошибке или невалидном JSON остаётся разметка из `index.html`.

Starvell, код `CONTORTUS`, email `jcapswohis@gmail.com` и Telegram разработчика остаются статическими элементами исходной визитки.

## Визуальный редактор

1. Откройте `/editor.html` через HTTP.
2. Измените профиль, ссылки, необязательные секции, SEO, фон или стиль карточки.
3. Live Preview обновляется через `window.ContortusSite.applyConfig(config)` без перезагрузки iframe на каждый ввод. На экранах до 800 px кнопка **Preview** ведёт к прокручиваемому preview под формой.
4. Порядок меняется drag-and-drop или кнопками **↑ / ↓**; после клавиатурного перемещения фокус остаётся на логичном контроле строки.
5. Диалоги редактора имеют подписи, focus trap, `Escape` и возврат фокуса инициатору.
6. **Export JSON** скачивает `config.json` для репозитория.
7. **Export HTML** скачивает `contortus-winter.html` со встроенными CSS, JS, SVG-спрайтом, WOFF2, frost-текстурами, аватарами и локальными пользовательскими изображениями. Файл работает напрямую через `file://`; явно указанные внешние HTTPS-изображения остаются внешними.

Черновик хранится под историческим ключом `localStorage.lyink-draft` для совместимости.

## Темы и движение

- `localStorage.contortus-theme`: `dark` или `light`; без записи страница следует `prefers-color-scheme`.
- `<meta name="theme-color">` синхронизируется с `#071d26` / `#eaf4f2`.
- `localStorage.contortus-motion`: `paused` или `running`.
- Canvas использует кэшированные sprites, 22–64 частицы и DPR не выше `1.5`.
- Снег останавливается при pause, `prefers-reduced-motion`, открытой модалке, `document.hidden` и `pagehide`.
- Без JS utility-кнопки скрыты; ссылки, выделяемый промокод, `mailto:` и CSS `:target`-модалки продолжают работать.

## Аналитика

Только на `contortus.space` и его поддоменах:

- `POST https://track.contortus.space/visit` — не чаще одного раза в 30 минут (`last_visit`);
- `sendBeacon` / `fetch` на `https://track.contortus.space/track` — клики по элементам с `data-track`;
- Яндекс Метрика `113351229` — отложенная загрузка `tag.js` после `load` через `requestIdleCallback`, Webvisor выключен.

На localhost, preview-доменах, других хостах и в standalone HTML внешняя аналитика не инициализируется.

## Структура

```text
├── index.html                     # Короткая статическая визитка, SEO/OG/JSON-LD, SVG-сцена
├── assets/
│   ├── art/                       # Морозный узор и текстура кнопки
│   ├── css/site.css               # Compact layout, темы, компоненты, responsive, motion
│   ├── css/animate.subset.css     # Локальный точечный subset Animate.css
│   ├── fonts/                     # Russo One, Golos Text и OFL-лицензии
│   ├── icons/                     # PWA и Apple touch icons
│   ├── images/                    # WebP-аватары и OG-обложка
│   └── js/app.js                  # Снег, темы, модалки, actions, config API, analytics
├── icons.svg                      # Авторский SVG-спрайт: 53 ID
├── editor.html                    # Live Preview, CRUD/reorder, JSON и standalone HTML export
├── config.json / manifest.json
├── selected.html / jackpots.html  # Сохранённые независимые маршруты
└── BRAND.md                       # Источник истины для compact-айдентики
```

## Проверка перед публикацией

1. Проверить 320×740, 390×844, 768×1024 и 1440×900 в обеих темах, а также низкое desktop-окно и мобильный landscape.
2. Пройти клавиатурой skip link → 5 ссылок → 2 действия → Starvell → разработчик → footer controls.
3. Проверить быстрые переключения тем, persistence, system theme, pause, live reduced-motion и скрытие вкладки.
4. Открыть/закрыть обе модалки мышью, клавиатурой, `Escape`, backdrop, deep link и Back/Forward; отдельно проверить no-JS `:target`.
5. Проверить успех и отказ clipboard для промокода, почты и share, а также реальные URL внешних ссылок.
6. Прогнать axe WCAG A/AA на странице и обеих модалках в dark/light на desktop/mobile.
7. Проверить редактор CRUD/reorder/mobile Preview и standalone `file://` без failed requests, включая кастомный фон в обеих темах.
8. Проверить `/selected.html`, `/jackpots.html`, CSP, локальные assets и отсутствие preview tracking.

Текущий компактный прогон: страница и обе модалки имеют 0 axe-нарушений в четырёх сочетаниях viewport/theme; 390×844, 768×1024 и 1440×900 помещаются в один viewport, 320×740 требует короткой прокрутки до 798 px; локальный HTTP payload около 215 КБ, CLS — 0.

## Деплой и лицензии

Статический хостинг/GitHub Pages; домен задаётся через `CNAME`. Сборка не требуется.

- код — [`LICENSE`](LICENSE), MIT;
- Russo One и Golos Text — SIL OFL 1.1, тексты в `assets/fonts/`;
- локальный subset Animate.css v4.1.1 — Hippocratic License 2.1, см. `assets/css/animate.LICENSE.txt` и modification notice в CSS.
