# CONTORTUS — Compact Winter Brand & Interface System

Этот документ фиксирует визуальный и технический контракт **короткой визитки** CONTORTUS. Главный принцип: обновлять графическую и моушн-оболочку, не раздувая исходный link-in-bio сценарий до лендинга.

## 1. Product truth

CONTORTUS — стример и создатель игрового контента. Посетитель приходит за конкретным действием: открыть Telegram, эфир на Kick, клип в TikTok, поддержать стрим, зайти в Discord, прочитать короткое «Обо мне», скопировать промокод или написать.

**Нельзя терять:**

- Roblox как визуальную основу, CS2 и Minecraft как темы канала;
- искренний, немного хаотичный, самоироничный характер без выдуманной «корпоративной» биографии;
- Telegram, Kick, TikTok, DonationAlerts, Discord;
- Starvell / Roblox и промокод `CONTORTUS`;
- `jcapswohis@gmail.com` и заказ сайта через `@mglochKa`.

Не выдумывать live-статус, число зрителей, расписание, размер скидки или партнёрские обещания без источника.

## 2. Инвариант короткой структуры

Исходная страница состоит из одной карточки шириной до **476 px**, карточки разработчика той же ширины и небольшого footer:

```text
Зимняя сцена: иней + гирлянда + многоярусные ели + Canvas-снег
└─ #card-shell
   ├─ аватар / CONTORTUS / bio / Roblox · CS2 · Minecraft
   ├─ Telegram
   ├─ Kick
   ├─ TikTok
   ├─ Донат
   ├─ Discord
   ├─ [ Обо мне | Контакты ]
   └─ Starvell · Robux · CONTORTUS
├─ Заказать такой же сайт · @mglochKa
└─ [ Поделиться | Пауза | Тема ] + copyright
```

**Запрещено по умолчанию:** длинный hero, снежный шар как отдельная секция, бегущая строка, навигационная шапка лендинга, главы каналов/биографии/каталога, scroll-jacking и повторяющиеся promo-блоки. Landing-референсы могут вдохновлять только качеством движения и композиции, но не структурой этой страницы.

## 3. Типографика

| Роль | Шрифт | Применение |
| --- | --- | --- |
| Display | **Russo One**, 400 | `CONTORTUS`, заголовки модалок; компактно и без параграфов |
| UI / body | **Golos Text**, variable 400–900 | bio, ссылки, подписи, кнопки, модальный текст |

- WOFF2 Cyrillic/Latin subsets локальные, `font-display: swap`.
- Имя на обычных экранах — около 23–28 px по media query; длинное имя из конфига получает `.is-long-name`, уменьшается и переносится с `overflow-wrap`.
- Основные названия ссылок — 12.5–14 px, weight 700; подписи — 10–11.5 px. На узком экране вторичные подписи могут скрываться или получать ellipsis, но не название действия.
- Не добавлять декоративные eyebrow к каждому блоку. Единственные маленькие метки оправданы внутри Starvell и карточки разработчика.

## 4. Цвет и темы

Холодный хвойно-синий воздух + молочный снег + тёплое золото. Light — не инверсия dark, а самостоятельный утренний зимний свет.

| Токен | Dark | Light | Роль |
| --- | --- | --- | --- |
| `--page` | `#071d26` | `#eaf4f2` | Базовый фон и scrollbar |
| `--card-bg` | `rgba(10,35,43,.88)` | `rgba(251,253,249,.93)` | Стекло основной карточки |
| `--modal-bg` | `#0e2d36` | `#f8fcf8` | Непрозрачное окно / solid style |
| `--link-bg` | `rgba(22,55,63,.74)` | `rgba(239,247,243,.94)` | Кнопки площадок |
| `--text` | `#f1f8f5` | `#15393c` | Основной текст |
| `--muted` | `#a9c3c4` | `#48666a` | Вторичный текст |
| `--subtle` | `#91b0b3` | `#536f72` | Подписи ссылок |
| `--gold` | `#f2c76e` | `#c99236` | Контуры и графические акценты |
| `--accent-text` | `#f2c76e` | `#7b5312` | Золотой текст с AA-контрастом |
| `--gold-surface` | `#e9ba61` | `#f2d18a` | Постоянный тёплый promo-акцент |
| `--gold-ink` | `#17373a` | `#173d3c` | Текст на золотом |
| `--focus` | `#ffd77e` | `#8a5b0d` | Видимое focus-кольцо |
| `--snow-on-button` | `.26` | `.64` | Видимость лежащего снега |

Дополнительно у каждой темы собственные `--shadow-*`, `--backdrop`, `--tooltip-*`, цвета пяти платформ, `--pine-*` и `--ground*`. Новые компоненты обязаны использовать токены.

Переключение меняет `data-theme`, `color-scheme`, `#theme-color`, сцену, Canvas sprites, поверхности, границы, тени и текстовые цвета. Класс `.theme-changing` включает короткий согласованный transition; никаких остаточных тёмных теней или светлого текста в light быть не должно.

### Пользовательский фон

`config.background` поддерживает color, gradient и image. Поверх него `#custom-background::after` накладывает тематическую вуаль: тёмную в dark и светлую в light. Для image её прозрачность вычисляется с учётом `overlay`, поэтому даже очень тёмный пользовательский фон не ломает light-текст. Опасные `url()` в gradient и протоколы вне allowlist отклоняются.

## 5. Сетка, формы, адаптив

- `.page-wrap` — flex-колонна `min-height: 100svh` с `justify-content: flex-start`.
- Вертикальное центрирование создаётся парой `.card-shell { margin-top: auto }` и `.site-footer { margin-bottom: auto }`. **Не заменять на обычный `justify-content: center`:** при нехватке высоты он обрезает верх карточки.
- Верхний safe padding 42–60 px оставляет место гирлянде. Если контент выше viewport, страница естественно прокручивается сверху вниз.
- Радиусы: `--radius-shell: 28px` (25 px на mobile), `--radius-link: 15px`, pill только для share/theme/motion/тегов.
- Основные ссылки — компактный вертикальный стек; «Обо мне / Контакты» — `grid-template-columns: repeat(2, minmax(0,1fr))`. Динамические grid-колонки всегда используют `minmax(0,1fr)`.
- `≤600 px`: mobile spacing, touch-контролы 44 px, упрощённые CTA.
- `≤410 px`: карточка разработчика получает icon-only arrow.
- `≤360 px`: сокращаются вторичные подписи и promo CTA становится icon-only; код `CONTORTUS` остаётся видимым.
- `601 px+` при высоте `≤940 px`: компактные вертикальные размеры без изменения структуры.

Ориентиры исходной визитки: 390×844, 768×1024 и 1440×900 помещаются в один экран; 320×740 имеет короткую прокрутку (около 798 px), но карточка начинается ниже гирлянды и footer полностью достижим.

## 6. Авторская графика

Вся иконография и декор локальные: `icons.svg`, inline `index.html`, `assets/art/*.svg`, `favicon.svg`.

- Единый язык: округлый геометричный штрих, тонкие ледяные контуры, приглушённые platform-цвета, точечное золото.
- `icons.svg` содержит 53 уникальных ID: 45 `i-*`, `logo-mark`, `snow-cap`, `button-snow`, предметные `art-*` и служебные символы. Сторонние icon packs и emoji как UI-иконки не использовать.
- `#button-snow` — двухслойный сугроб с молочной вершиной и холодной нижней кромкой. Положение/ширина варьируются между кнопками, чтобы не получать копипаст-полосу.
- `#winter-pine` — многоярусная ель с отдельными снежными ветвями, двумя планами глубины и разными масштабами.
- Снег лежит на физически уместных верхних поверхностях: аватаре, кнопках, promo. Не превращать каждый край в одинаковую белую рамку.
- Декоративные SVG — `aria-hidden="true"`; icon-only controls имеют точный `aria-label`.

`assets/images/contortus-avatar.webp` — локальный квадратный WebP 320×320 для основной визитки. `video/avatar.jpg` сохранён для совместимости редактора/импорта. `assets/images/contortus-winter.webp` и `og-contortus.jpg` используются как расширенный образ персонажа в metadata/social preview, а не как повод вернуть длинный hero.

## 7. Motion language

Motion быстрый, функциональный и подчинённый короткому сценарию.

### Одна entrance-последовательность

- карточка: `cardArrival`, `.58s`, лёгкие `translateY(12px)` + `scale(.985)`;
- ссылки: `buttonArrival`, `.44s`, stagger `38ms`, только `opacity/transform`;
- аватар: локальный `zoomIn`; footer — спокойный `fadeInUp`;
- никаких reveal-спектаклей ниже fold: нижних длинных глав нет.

### Постоянная атмосфера

- Canvas-снег: кэшированные dot/crystal sprites, 22–64 flakes в зависимости от ширины, DPR ≤1.5, уменьшение числа на слабых CPU;
- гирлянда: медленный `bulbTwinkle` 4.6s с разными отрицательными задержками;
- `will-change` выставляется только карточке во время pointer tilt;
- tilt работает только для mouse + fine pointer, использует один кэшированный rect и один rAF-write, сбрасывается при leave/modal/pause.

### Ответ на действие

- аватар: `medallionShake .62s`, 20 короткоживущих DOM-снежинок с очисткой и ускорение Canvas на 2.2s;
- успешное копирование Starvell: редкий `tada` подарка, check icon и короткая подпись `· скопировано`; при ошибке — `· ошибка копии` + ручной код в toast;
- hover поднимает только интерактивные поверхности на 1–3px; active даёт тактильный scale;
- theme control получает короткий `pulse`, переходы цвета не используют `transition: all`.

### Остановка

Pause и `prefers-reduced-motion` прекращают ambient-работу и оставляют весь контент видимым. Canvas дополнительно останавливается при открытой модалке, `document.hidden` и `pagehide`. При системном reduced motion контрол имеет `aria-disabled="true"`, остаётся фокусируемым и объясняет причину через label/toast. Animate.css subset ограничен `fadeInDown`, `fadeInUp`, `zoomIn`, `pulse`, `tada`.

## 8. Модалки, клавиатура, устойчивость

- Нативные `<a>` для переходов и `<button>` для действий; `noopener noreferrer` для внешних `_blank`.
- Skip link ведёт на программно фокусируемый `#primary-links[tabindex="-1"]`.
- Модалки имеют `role="dialog"`, `aria-modal`, `aria-labelledby`, `visibility:hidden` и `inert` в закрытом состоянии.
- В JS-режиме состоянием управляет `.is-open`, фон получает `inert`; focus trap удерживает Tab/Shift+Tab, закрытие возвращает фокус текущему trigger.
- Обычное открытие делает `history.pushState`; Escape/close/backdrop возвращаются через `history.back()`. Browser Back/Forward синхронизируют окно без накопления пустых записей. Прямой deep link без созданной записи очищается через `replaceState`.
- `:target` в CSS применяется только под `.no-js`: Chromium может сохранять stale `:target` после `replaceState`, поэтому JS и no-JS режимы намеренно разделены.
- Promo не отменяет переход на Starvell; clipboard failure никогда не выдаётся за успех. Share игнорирует пользовательский `AbortError` без ложного toast.
- При полной потере JS/config статический контент не исчезает; `[hidden]` имеет `display:none!important`, `.no-js .js-only` скрыт специфичным правилом.

## 9. Контракт конфигурации и экспорта

```js
window.ContortusSite.applyConfig(config);
window.ContortusSite.refreshMetrics();
```

Для preview/standalone:

- `window.__IDID_CONFIG__` — объект конфигурации вместо сетевого `config.json`;
- `window.__IDID_ASSETS__` — map локальных путей в data URL.

`theme.style` принимает `glass`, `solid`, `minimal`; `theme.radius` ограничен безопасным диапазоном. Для `links[].iconImg` используется `icon: "link"`; битая картинка заменяется `#i-link`. Порядок определяется DOM-массивом, не CSS `order`.

Экспортер инлайнит CSS/JS/SVG/fonts/art/images, заменяет `icons.svg#id` на `#id` и перезаписывает CSS `url()` независимо от одинарных/двойных кавычек. Готовый standalone не должен запрашивать `/fonts/*`, `/art/*`, `icons.svg` или `assets/js/app.js` через `file://`.

## 10. Контрольная матрица

Перед сдачей обязательны:

- 320×740, 390×844, 768×1024, 1440×900 в dark/light + 844×390 landscape и низкий desktop viewport;
- `scrollWidth === innerWidth`, отсутствие clipped controls/названий, достижимый footer;
- keyboard order, skip link, focus trap/return, dialog history и malformed hash;
- system/persisted themes, быстрые toggles, pause/reduced/visibility, tilt reset и avatar cleanup;
- точные URL, promo/email/share success + fallback + failure;
- no-JS, broken config, XSS/unsafe URL/gradient и broken custom icon;
- axe WCAG A/AA страницы и обеих модалок в desktop/mobile dark/light;
- редактор desktop/mobile: axe, CRUD, keyboard и drag reorder, все icon options, JSON и standalone `file://` без failed requests;
- custom background в обеих темах, CSP HTTPS images, production analytics + нулевой preview tracking;
- независимые `/selected.html`, `/jackpots.html`, статический аудит assets/SVG/XML/JS и `git diff --check`.

**Делать:** сохранять краткость, проверять реальные кадры, давать каждому движению причину, оставлять enhancement-слои необязательными.

**Избегать:** возврата лендинга, шаблонного фиолетового неона, случайных badge, emoji-иконок, тяжёлых DOM-частиц, постоянного `will-change`, ложных статусов и `overflow-x:hidden` вместо исправления ширины.
