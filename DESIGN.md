# 桌上 · Design

The desk is a cloud-white, pale-blue workspace inside DeepSeek Harness. It shares the visual world of the desktop Desvis app: an airy sky wash, crisp white cards, one clear blue for actions and live state, quiet blue-grey copy, generous rounded corners and system sans type. The desktop remains a calm field for notes, pictures, link cards, app entries, task cards, floating conversations and shared memory. There are no wood/paper textures, tilts, serif display headlines or indigo gradients.

## Brand mark

- **Product icon**: the DSH plugin uses the desktop Desvis app's current default product icon directly: the classic black cat peeking over a cloud on a sky-blue rounded square (`live/assets/icons/47.png`). No replacement desk/spark tile is drawn. The package exports `icon.png`, a 384px transparent-corner copy (121 KB, under DSH's 256 KiB limit) made from that canonical 1254px asset; the top bar and sidebar fetch that same file as a blob from the Host's authenticated `GET /on-my-desk/api/brand-icon` route and draw the object URL.
- **The spark**: the four-point star with its small echo is the icon for 对话, the chat header, the chat hint and the empty-state primary action. It is always the single action blue, never a gradient.
- **Workspace tabs**: each native DSH workspace carries the same 16px line desk glyph used by Desvis. The active tab's glyph turns blue; inactive glyphs are muted blue-grey.

## Foundations

### Colour

Cloud blue and white carry the surface. Blue is the only action/active colour; semantic state colours appear only in text, dots and small status washes.

| Token | Value | Use |
| --- | --- | --- |
| canvas | radial `rgba(220,239,255,.533)` at top centre → transparent 75%, over linear `#edf6fe → #f7f9fd` 80% | desk background, fixed lighting, no texture |
| paper | `#ffffff` | cards, floating sheets, tray, dialogs |
| ink | `#222b37` | titles, note text, primary labels |
| ink-2 | `#40556b` | body copy on white, task outcomes |
| faint | `#586b80` | secondary copy, placeholders, counts, metadata |
| blue | `#2176b7` | primary buttons, active tab glyph, live dots, focus rings |
| blue hover / press | `#185d96` / `#145486` | primary button states and strong blue text |
| pale wash | `#edf6fe` | section bands, soft hover, quiet chips |
| blue wash | `#e4f3ff` / `#eaf5ff` | active 对话 dock button, writing badge, soft actions |
| hairline / border | `#e6eef6` / `rgba(53,85,121,.125)` | dividers and sheet outlines |
| lift | `0 1px 3px rgba(36,77,117,.063), 0 8px 24px -6px rgba(49,88,129,.11), 0 18px 40px -20px rgba(54,84,118,.14)` | every white floating surface |
| note butter | `#fff0b8` | note colour 0 |
| note mint | `#def3e7` | note colour 1 |
| note sky | `#d7ecff` | note colour 2 |
| note blush | `#ffe4de` | note colour 3 |
| note ivory | `#fffef8` | note colour 4, long-writing default |
| link glyph | `#3c63c6` on `#e7f0fe`, hover `#dcebff` | link and reference glyph tile |
| app glyph | `#386e48` on `#e2f2df`, hover `#d6ecd2` | application-entry glyph tile |
| picture well | `#edf2f8` | image mat, with an 8px inner radius |
| understanding tag | `#17639d` on `#e6f4ff` | “理解” labels on links, apps and pictures |
| running / waiting / done / failed | `#185d96` / `#8a5a12` / `#206c49` / `#ad4028` | task state text and matching dots |
| waiting wash | `rgba(197,137,42,.1)` with `rgba(164,110,25,.15)` inset edge | task question box |
| error wash | `rgba(180,57,41,.06)` | inline failure outcome |

- Ink is 13:1 or better on the pale-blue canvas and 14.3:1 on white. Faint copy clears 4.5:1 on white, the canvas and all five note tints; placeholder text uses the same faint token, never opacity.
- Blue with white text is 4.84:1; blue action text on pale washes is at least 5.7:1. State labels are always written out, never colour-only.
- Note paper is tint + a faint white upper-left wash (`rgba(255,255,255,.08)` to transparent at 70%); no warm paper fibres, grain, neon or tilt.
- Modal shade is cool `rgba(33,56,84,.17)` with 4px blur. Tray shade is a 7% cool wash. The dock is translucent white `rgba(255,255,255,.86)` with 18px blur.

### Typography

One system sans family runs every surface, including the empty state: `-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`. There is no serif exception. Weights are real: 400 body, 500 controls, 550 emphasis, 600 title, 650 empty-state/settings headings.

| Role | Size | Weight | Notes |
| --- | --- | --- | --- |
| workspace tab | 15 | 400 / 550 current | 37px high, 8px glyph gap, 11px radius |
| task switch / object count | 14 / 12.5 | 500 / 400 | task glyph 16px, tabular count; count is a 19px blue badge |
| note body | 17 | 400 | 1.8 line-height, 20px side gutter, 12px top rhythm after the bar |
| note / chat metadata | 10–13 | 500–600 | Agent badge 10px, kind tag 10px, chat state 12.5px |
| object title | 16 | 550 | single-line ellipsis; domain 12px faint |
| object third line | 12 | 400 | domain then cached description or 11.5–12px understood excerpt |
| card meta / task progress | 11.5–12 | 400 | tabular numerals, faint blue-grey |
| task card title | 16 | 600 | 1.45 line-height, wraps anywhere |
| task step / waiting question | 12.5 | 400 / 500 active | 14px mark + text, 24px min row; question 12.5px/1.55 |
| task outcome / error | 12.5 | 400 | 3-line clamp; error uses the pale brick wash |
| chat title | 14 | 600 | single-line ellipsis, max 62% of header |
| chat hint title / body | 19 / 13 | 600 / 400 | body max 350px, 1.75 line-height; hint ref 12px |
| tray title / heading | 17 / 12 | 600 / 550 | title plain sans; headings quiet blue-grey, no tracking gimmick |
| tray row title / sub-line | 13.5 / 12 | 400 | title ellipses; sub-line carries desk, progress, state, time |
| dialog title | 18 | 600 | 0.02em tracking |
| empty-desk title / lede | 28 / 14 | 650 / 400 | sans; title balanced, 1.35 line-height; lede max 34ch, 1.8 |

Chrome labels stay plain nouns or verbs: 对话、写便签、图片、链接、应用入口、任务、引用、记住的事. Chinese copy uses natural punctuation.

### Space, shape and elevation

- Base rhythm 2px. Popover/action controls use 10px radius, dock buttons 15px, floating sheets 21px, dialogs 23px, dock shell 22px.
- **Top bar**: 72px natural height (`18px 24px` padding), 8px gap. Product icon 36px; no wordmark or divider line in chrome. Tabs sit in a 5px padded row, 4px gaps. The task switch is 34px high, 11px radius.
- **Notes**: 15px radius, 34px handle strip, 14px colour dot, 28×4px grip line, 20px body gutter. No rotation. New notes drop 6px and fade in.
- **Handoff paper**: still a normal note, with a `handoff` marker. Tinted cloud-white `#f7fbff`, a 3px sky-blue top rule inset 22px, a compact solid-blue `收工纸` chip in the bar, and a 30px pale-wash `从这张纸接着做` action along the bottom. The textarea stays editable; the action is not another card.
- **Link / app cards**: white 18px shell, 36px bar, 46px glyph tile at 13px radius, 6px row padding with 12px outer gutter and 13px gap. Allowed width 220–420px, height 82–180px; default 292×112.
- **Pictures**: white 15px shell, 36px bar, 10px side margins, 8px-radius image well and caption strip of at least 36px. With an understanding the caption gains an indented blue-tinted 理解 line while the well keeps `flex: 1`. Creation height is `74 + (width - 22) / aspect`, clamped 140–460px; resize bounds 180–520 wide and 130–620 tall.
- **Writing paper**: same 15px note; grows naturally to the 620px ceiling. Its textarea keeps 17px/1.8.
- **Task card**: 292px wide, natural height, 18px radius, white surface (waiting is `#fffdf9`; failed/interrupted `#fffbfa`), 36px bar, body padding `1px 15px 13px 16px`, 30px action buttons. z-index 2 above notes; live drag lifts to 60. Store estimate 150–480px is used only for placement / `fitDesk`.
- **Dock**: intrinsic width, max `calc(100% - 24px)`, 7px padding, 3px gaps, white glass shell with cool hairline and lift. All five actions are direct buttons; wrap onto another line when needed and never hide behind a menu. No separator.
- **Conversation sheet**: 21px radius, white, 448px wide. Header 45px with 16px left padding; default placement right inset 22, top 14, height fills the stage. Each new window cascades 26px left and 22px down (wrapping after four columns / five rows). Narrow stage (<1120px) gives the open window the whole stage and hides the scene/dock.
- **Task tray**: max 363px (screen − 36), top 70, right 22, max-height screen − 92, 21px radius, white, cool deep lift. It is an overlay with a 7% cool veil; outside click or Escape closes it.
- **Dialog**: max 400px at 90% width, 24px padding, 23px radius, white, cool hairline and `0 15px 55px rgba(33,56,84,.18)` shadow.
- **Toast**: dark ink `#232732` pill, 14px radius, 11×16 padding, 13px white text, centered above the dock.

## Layout

```
┌ top bar ──────────────────────────────────────────────────────────────────┐
│ [cat icon]  ▣ 工作区 A  ▣ 工作区 B →            ≡ 任务 2 │ 4 件物品       │
├ stage ────────────────────────────────────────────────────────────────────┤
│   [notes, scaled into the desk frame]          ┌ conversation window ┐   │
│                                                │ ✦ spark title  +  × │   │
│                                                │ 引用 [note] [×]     │   │
│   ┌─ ✦ 对话  便签  图片  链接  应用入口 ─┐      │ hint / transcript   │   │
│                                                └─────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

1. The top bar is chrome only: the Desvis product icon, native workspace tabs with the desk line glyph, task switch with count and quiet object count. No breadcrumbs, no plugin-controlled add/rename/delete. Tabs follow DSH's live workspace list exactly. The count reads “N 张便签” when every object is a note, otherwise “N 件物品”. The task badge counts open real tasks across all desks (running, waiting, failed or interrupted).
2. `fitDesk` leaves room for the 448px conversation sheet + 40px gutter. With no sheet open the scene caps at 1.04× and centres. With a sheet open the desk frame and visible task cards shrink into the remaining width. Scene refit transitions 260ms.
3. Dock: **对话** is always the first action and uses the pale-blue active material; then **写便签**; then **图片**, **链接**, **应用入口**. The three add actions click straight into the picker/dialog. If the bar exceeds its max width it wraps in place.
4. A fresh desk stays quiet: opening the panel never forces a blank chat over the notes. The dock, task tray, a task card's open button, or a double-click on blank space opens one.
5. At ≤820px the top bar tightens to 12px side padding and a 32px product icon; the task label and object count are hidden while the icon and blue count badge stay. Dock buttons switch to 55px vertical icon+label tabs, 12px labels, 22px icons. Tray moves to 12px from the edge and dialogs stay fluid. Nothing becomes a menu.

## Components & states

### Brand icon, rail icon and tabs

- The top bar renders the product icon at 36px (32px at ≤820px) with a 23% border-radius clip and a cool `drop-shadow(0 2px 4px rgba(35,93,130,.22))`. The DSH sidebar entry renders the same icon at 20px inside DSH's rail button without a shadow. Both call `useBrandIconUrl()`: it fetches `BRAND_ICON_URL = API_BASE + '/brand-icon'`, turns the PNG bytes into one page-lifetime object URL (`brandIconObjectUrl`), and renders that `<img>` (or a same-size empty placeholder while it loads). Do not draw a second tile, gloss, desk or spark over the product artwork.
- Tabs are rounded controls, not underlined typography. **Rest:** transparent, `#60636b` 15px/400 label, 16px blue-grey desk glyph. **Hover:** `#e2f1fd` fill, ink label, no shadow. **Current:** white fill, ink 550 weight, 11px radius, soft cool shadow `0 1px 3px rgba(41,80,121,.13), 0 3px 10px rgba(41,80,121,.03)`, blue glyph; hover stays white. **Press:** deeper pale-blue `#d6eafb` with 1px downward feedback. All states keep identical metrics; long titles truncate; tooltip carries title + path. Focus-visible is the shared 2px blue ring.
- There is no add button in the tab row: workspaces are managed by DSH itself.

### Task switch and object count

- **Tasks** is a 34px high rounded action, 11px radius, 7px icon-label gap, 14px/500 `#3a5268` text with a 16px line-list glyph. Hover/press is `#e2f1fd`; expanded (`aria-expanded="true"`) is `#e0f2ff` with blue text/icon. The open-task count is a round `#2176b7` badge, white 12px/600 tabular text, min 19px (grows to a pill for two digits). The count does not change the label weight.
- The quiet object count sits 6px after a 1px cool divider, 12.5px faint, tabular.

### Notes

- Paper: `1px solid rgba(52,85,116,.08)`, 15px radius, tint + 8% white wash, lift stack. Hover raises 2px and deepens the cool shadow. Focus (`is-focused`) draws a 2px 24% blue ring around the paper. Dragged (`is-live`) raises 2px with a 1px 22% blue ring and a 22px ambient shadow. While any note is live, every chat sheet gets a 2px dashed 42% blue drop-zone outline.
- Bar: 34px high on a faint cool wash. Colour dot is 14px with cool 26% border and 7px invisible hit expansion; hover scales 1.1 and adds a 3px 12% blue halo. Grip line is 28×4px at 14% ink. Agent pill is 10px/600 blue text on 64% white with a 12% blue edge. Delete is a 24px button with 8px radius: opacity 0 at rest, 62% on sheet hover/focus-within, full on direct hover/focus; hover wash is 8% cool ink.
- Textarea: transparent, ink `#222b37`, 17px/1.8, cobalt-blue caret `#2176b7`, selection 18% blue, placeholder `#586b80`. Focus adds a 2px-radius-friendly 14% white wash inside the tinted paper. Resize corner is a 20px hidden chrome-free target with Desvis's diagonal-stripe triangular mark; hover turns blue.
- Writing state: a read-only draft gets `is-writing`; the Agent chip switches to `#e4f3ff` with a 5px pulsing blue dot and literal “Agent 正在写…”. When the owning session stops, the chip returns to the static Agent chip and text becomes editable. An empty draft shows “正在起笔…”.

### Link and app-entry cards

- They share the white card shell, 15px radius, 36px drag bar, cool border/lift, hover lift, focus ring and live-drag state. The bar holds a quiet blue-grey kind pill, centred grip and shared `×`; it is the drag handle and drop-to-quote surface. Text itself is never a drag handle.
- **Link**: white `#ffffff`; row margin `0 12px 13px`, 6px padding, 11px radius, hover `#eff6fc`. Glyph is a 46px tile at 13px radius, `#e7f0fe` fill and `#3c63c6` line icon; hover deepens to `#dcebff`. Title 16px/550 ink, domain 12px faint, 12px up-right arrow at 58% hover opacity lift only inside the row. Whole row is a real `<a target="_blank" rel="noopener noreferrer">`.
- **App entry**: same geometry and white shell; glyph tile is green `#e2f2df` with `#386e48` icon, hover `#d6ecd2`. Row hover remains `#eff6fc`.
- **Third line = what is known**: after the domain, one 12px truncated line shows the fetched page description/excerpt, or the Agent's `understanding` prefixed by the 9.5px/600 blue 理解 tag on `#e6f4ff`. While first read runs: italic-free “正在读取网页…” in 11.5px; failure: `#ad4028` “网页没能读取” with error tooltip. The text column starts at the top of the 6px-padded row while the glyph and arrow centre; the card's hidden overflow clips a shrunken card from the bottom, so the optional third line drops first and the title never slides under the bar.
- Focus-visible on the row is the 2px blue ring inside its radius.

### Picture cards

- White 15px shell with 36px bar; image well has 10px side margins, 8px radius, `#edf2f8` mat and `object-fit: contain` (never crop). The image has no drag/selection. Caption strip is ≥36px, 13px faint with image line icon; understanding adds a second indented `padding-left: 18px` row with the 9.5px 理解 tag on `#e6f4ff` and 11.5px/1.5 text ellipsised, full text in tooltip. Well keeps `flex:1`.
- Blob fetch lifecycle and error/loading copy stay as implemented. Loading shows “正在显影…”, failure “图片暂时显示不出来” in `#ad4028`; no shimmer or large skeleton.
- Resize bounds and cursor match notes; caption stays one/two lines.

### Writing and task cards

- **Writing**: described under Notes. `desk_start_note` lays the white draft paper, each `desk_write_note` grows it (≤800 chars per call), `desk_finish_note` settles it. `fitDesk` re-centres as the paper grows.
- **Task card** is a real task object's visual slip, not a separate scheduler. It uses the same white shell language as notes but is 292px wide and 18px radius, with no resize corner and no tilt.
- Card bar: 36px, task list glyph + 10px/600 blue 任务 chip on `#eaf5ff`, grip line, shared ×. × only hides the card (task stays in tray); hover/focus reveal equals notes. Card sits at z=2; live drag raises to 60 with the same cool shadow/ring.
- Body: 16px/600 title; 11.5px metadata with a 6px status dot + written status, done/total steps, and 第 n 次 when retried. Status colours: running `#185d96` with pulsing blue dot; waiting `#8a5a12` dot `#c68a2e`; done `#206c49` dot `#2e8b65`; failed `#ad4028`; interrupted `#8a5a12` hollow `#c68a2e` ring.
- Steps: ordered list of 24px rows, 14px mark + 12.5px text. Pending = 1.3px cool-grey hollow ring `#c3d2df`; active = `#e4f3ff` mark with 1.4px blue ring and pulsing 5px blue dot, ink 500 text; done = solid `#2176b7` with white check and muted `#5f7388`; failed = solid `#ad4028` with white ×; skipped = hollow ring with 6px dash. Optional step note is tooltip only.
- Waiting question: pale amber wash rounded 10px, 10px/600 tag 等你确认, 3-line 12.5px question. Outcome: up to 3 lines. Error: brick text on 6% brick wash, 9px radius. Deliverable: full-width 10px-radius pale-blue row with note icon, 10.5px 交付物 label, truncated title and arrow; click focuses that note's textarea. Footer actions are 30px pills: primary solid blue for 重试/继续/去回复; secondary soft-blue wash for 打开对话. Running cards expose only 打开对话.

### Task tray, desk memory, global memories, archived desks

- Tray: 363px white sheet with 21px radius, cool border, deep cool lift, top 70 right 22. Opens with 160ms fade; cool 7% shade closes on click; Escape closes. Header 17px/600 title at left, 28px close at right.
- Sections use 1px `#e6eef6` separators, 12px/550 faint headings. Rows use 9×6px padding, 10px radius; hover is `#edf6fe` only, no border/lift/weight change. Dots match task statuses; recent conversations use cool grey-blue dot. Task actions are 26px high `#eaf5ff` pills with `#17639d` text, failed retry uses soft brick. Remove × is 24px, 62% faint, full on hover/focus. Unfinished tasks first max 10, then 已完成 subheading and max 6 done. “还有 n …” is 12px faint.
- **桌上的共同记忆 · N 条** shows the latest 8 entries for current desk as plain 13px/1.65 `#33485e` text with a 22px remove button. Older count explains Agent can search. Empty state names the three sources.
- **记住的事** is the final section for cross-desk explicit memories with the same row material. Scope is distinguished by heading copy, never colour.
- **归档的桌 · n** appears only with archived desks: inner white-blue card `#f8fbfe` with `#dae6ef` border at 16px radius, 13px/600 title, 12px meta/path, and a 30px soft-blue 找回这张桌 button. No delete/export in tray.
- Footer: 10px top padding, 1px hairline; **新对话** is a 38px full-width `#eaf5ff` pill, `#17639d` 14px/550, hover `#d9eeff`. The tray is secondary to dock's primary chat entry.

### Reference chips

- Chat reference strip sits below header with `#f5faff` band, 8/14/8/16 padding and bottom hairline. Label is 12px faint. Chips are 26px high, 9px radius, `#e6f4ff` fill, `#175987` 12px text, 6px gap, blue kind glyph (note/link/app/image) and an 18px remove button; hover on remove adds a 72% white wash. Chip text truncates at 210px max; label and chip metrics never jump with kind.

### Conversation windows

- White sheet, 21px radius, cool border, lift shadow; active window adds a 1.5px 24% blue outer ring plus deeper ambient. Clicking anywhere raises it. Dragging header uses pointer capture; no text selection.
- Header: 45px, left padding 16px. Blue 19px spark + 14px/600 title (max 62%) + running state slot (`#586b80` 12.5px with 6px pulsing blue dot and literal state text) + two 30px icon buttons (+ / ×) with 9px radius and `#edf6fe` hover. Drag cursor grab/grabbing.
- Body is the host's real DSH conversation; DSH's internal DOM is never restyled.
- Blank hint (pointer-transparent): centered near 27% height, 22px blue spark, 19px/600 title, 13px/1.75 faint body max 350px, then 12px slight-secondary drag tip. The host transcript replaces it after first send.
- Loading is 13px faint; error is 13px `#ad4028` with `padding:22px`.

### Dock & icons

- Shell: `rgba(255,255,255,.86)` + `backdrop-filter: blur(18px)`, 1px `rgba(49,92,129,.10)` border, 22px radius, 7px padding, 3px gaps, cool lift. It is composition chrome, not a scene card.
- Buttons are 46px high, 15px radius, 0 15px padding, 14px/500 text, 9px icon gap; icon box 25px. All are transparent at rest; hover `#e2f1fd` and lifts 2px; press `#d6eafb` and settles 1px down. **对话** has `#e4f3ff` fill and `#185d96` text at rest, hover `#d9efff`, active `#cde8fb`. There is no gradient and no separator.
- Icons are the colorful Desvis line illustrations: blue four-point spark for 对话; tilted butter note with white fold for 写便签; sky-blue picture frame with yellow sun and green hills for 图片; bright-blue outer chain over light-blue inner chain for 链接; lavender window with fold/arrow for 应用入口. They are decorative (`aria-hidden`), while every button carries its localized name/title.
- Empty-state and dialog primary actions share the same solid `#2176b7` fill, 10px radius and tiny inset highlight. Ghost actions are white with a 16% cool ring. The tray's 新对话 is softer blue wash.
- On ≤820px, dock buttons become 55px vertical icon/label tabs (22px icons, 12px labels), gap collapses, shell padding 5px, bottom inset 12px.

### Empty desk, no workspaces, dialogs, toast, loading

- **Empty desk**: sans 28px/650 ink title, 14px faint lede max 34ch, two 42px-high radius-12 actions: solid blue **开始对话** with spark, white outlined **写一张便签** with plus. No illustration, sample notes or generated copy.
- **No workspaces**: same product-icon header with no wordmark; quiet centred 28px sans status (“还没有 DSH 工作区”) plus one explanatory line. No plugin-side workspace create.
- **Link / app dialog**: 400px max, 23px radius white sheet over 17% blue-grey blurred shade. 18px/600 title, 13px/500 labels above 44px inputs (16px text, `#c7d5e2` border, 10px radius, blue focus ring 12%), 12.5px tip. Submit is solid blue 放上桌; cancel is quiet. Error text 12.5px `#ad4028`, `role=alert`, invalid state marked on URL. Esc and outside click cancel; URL validation mirrors Host rule.
- **Toast**: `#232732` pill with white 13px text, 14px radius, lift shadow, `role=status`. Appears above dock.
- **Loading**: three 150×104 note skeletons (butter/mint/sky) inside the tinted paper material with cool border/lift, slow white sheen only, plus 13px faint caption. No spinner or tilt.

## Motion

- Durations: hover/press 130–160ms, dialog/tray fade 160ms, sheet-in 260ms horizontal 14px + fade, note/task drop 280ms 6px + fade, scene refit 260ms, dock hover lift 140ms. Curves are ease-out (`cubic-bezier(.2,.75,.25,1)` for sheets/drops, `.22,.8,.3,1` for refit).
- Only live signals pulse (1.05s ease-in-out, opacity .32 ↔ 1): running chat dot, running task/step dots, and Agent writing dot. No idle floating, page-load choreography or shimmer except loading skeleton.
- `prefers-reduced-motion: reduce` removes all transitions/keyframes, lifts/translations and dot animations; state labels, rings and dots remain visible statically. Reduced mode is a first-class branch, not an afterthought.

## Accessibility

- Every actionable element is a real button, link, input or textarea. Icon-only buttons carry localized `title` and `aria-label`; bilingual strings come from the DSH locale service. Focus-visible is a 2px solid `#2176b7` outline with 2px offset throughout.
- Desk tabs carry `aria-current="page"`; task switch carries `aria-haspopup="dialog"`, `aria-expanded`, controls the tray; tray is `role="dialog"`, closes on Escape/outside click. The hidden file input is `aria-hidden`, `tabIndex=-1`, display none; the visible 图片 button is the named picker control.
- Note textarea is labelled 便签内容; focus is shown by the sheet ring. Drafts expose `readOnly` and visible writing text. Resize handles and grip bars are `aria-hidden` decoration; delete is keyboard reachable and appears on focus-within.
- Link/app rows are real links with meaningful titles/tooltips; picture `<img>` alt uses filename and caption repeats it; loading/failure are written. Dialogs are `role="dialog" aria-modal="true"`, titled via `aria-labelledby`, inputs individually labelled; invalid URL sets `aria-invalid` and error uses `role="alert"`.
- Task cards are `role="group"` with accessible name 任务：{title}（{status}）; status, steps, question, result and failure are literal text. Steps are an ordered list with decorative marks. Each card's hide, primary action, open conversation, deliverable are separate real buttons. Tray task rows split the main open button from sibling retry/continue/reply/remove buttons; no nested buttons. The deliverable button focuses the note textarea after state update.
- Contrast: ink 14.3:1 on white/13:1 on canvas; faint 5.5:1 on white/5.0:1 on canvas and ≥4.5:1 on all note tints; white-on-blue 4.84:1; status colours ≥5.8:1 on white. Text never relies on opacity below 55% as its only signal. Remove controls have 22–24px hit areas with visible focus and hover/focus reveal as specified.
- Touch targets: dock buttons 46×≥74px, task actions 26px high, note/task × 24px, colour dot visually 14px with 28px hit circle, resize handle 20px. All interactive controls remain operable with keyboard; no action is hidden behind hover alone.

## Implementation notes

- **Product icon is a real raster asset served same-origin.** `icon.png` is derived from the canonical desktop Desvis `47.png` with transparent corners. `index.js` registers `GET /on-my-desk/api/brand-icon` (authenticated, `image/png`, `nosniff`, private one-hour cache) reading that file with `readFileSync(new URL('./icon.png', import.meta.url))`; `client.js` fetches `API_BASE + '/brand-icon'` and reuses a single blob object URL for both the top bar and sidebar, mirroring the proven `ObjectCard` image path. Do not inline the icon as a `data:` URL or assume a document-relative asset path: the DSH app window left that image slot blank. There is no inline `url(#gradient)` in the app: DSH's document base URL would break fragment references. CSS backgrounds carry the only gradients in the running UI.
- **Mixed object list.** Every paper lives in `desk.notes`; `kind` is `note`, `link`, `app` or `image`. Notes keep the old shape and optional `draft` / `draftSessionId`; the client chooses `NoteCard` or `ObjectCard`. Geometry clamps live in `lib/store.js` (`shapeObject`) and mirror in the client for live resize. `fitDesk`, refs, drag-to-quote and delete are kind-agnostic. `COLORS` in `client.js` is the five-tint array documented above; the state stores only the colour index.
- **Pictures stay out of JSON.** Host sniffs PNG/JPEG/GIF/WebP (≤8 MB, no SVG) and writes `$DSH_HOME/on-my-desk/assets/<id>.<ext>`; state holds metadata. `ObjectCard` fetches `GET /on-my-desk/api/asset/<id>` as a blob and shows it from an object URL, revoked on unmount. Deleting an object removes its asset; removing a workspace archives the desk and keeps image bytes.
- **Writing is a three-call conversation.** `desk_start_note` creates a draft, `desk_write_note` appends ≤800 characters, `desk_finish_note` clears draft flags. Client treats a draft as writing only while its owning Session is running; direct edits to a draft clear draft flags in the store.
- **Handoff is a paper, not a new object type.** A note may carry `handoff: { sessionId, generatedAt }`; its body is the human-readable handoff. `desk_write_handoff` validates fields and rewrites the same Session's paper in place. The chat header posts `handoff/request`; Host queues a real prompt to that Session. `handoff/resume` creates a new native Session in the same workspace and queues a prompt pointing at the paper; it never copies chat history. Both directions rely on ordinary Agent turns and are not guaranteed until the response arrives. In the header, `收工` is a compact pale-wash text button before the shared icon buttons; blank Sessions do not show it.
- **Prompt stays paired with the surface.** The Host system-prompt section lists current desk objects (type, author, title, short gist/URL/dimensions, draft marker) and the progressive-writing/reference rules. UI copy and prompt copy are changed together.
- **Real tasks are data, cards are a view.** `desk.tasks` holds independent records (`sessionId`, title, brief, status, steps, waitingQuestion, summary/error, deliverableNoteId, paper `{x,y}`, paperHidden, attempts, timestamps). `TaskPaper` renders tasks where `taskPaperVisible` is true. `fitDesk` gets visible task-card rectangles using the same conservative height estimate as `lib/store.js` (updated for the 36px bar, 16px title, metadata row, 12.5px question/outcome and 30px actions). Retry/continue calls `POST /on-my-desk/api/task/retry`; Host snapshots, sets running and prompts via `sessionController`, restoring on failure. Host never runs tasks itself. `tiltFor` is intentionally gone: cards are axis-aligned in the Desvis-aligned theme.
- **Height estimates follow the new chrome.** `estimateNoteHeight` accounts for the 34px bar, 12/17px text padding, 1px sheet border and 17px × 1.8 body rhythm (`71 + 30.6 × lines`); auto-created pictures use the 36px bar, 10px side gutters, 36px caption and 1px border (`74 + (w - 22) / aspect`). Initial draft height still clamps to at least 300px, so an empty long-writing sheet opens at 300px and grows in 800-character chunks.
- **Shared memory is per-workspace and keyword-searchable.** `desks[workspaceId].memory` entries hold text, tags, source, timestamps. `addDeskMemory` upserts object/task-sourced entries in place and dedupes explicit text. Tokenizer splits English/number runs as whole words and CJK into full phrase + bigrams; scores text/tags/source, returns excerpts, falls back to latest on empty query. Client tray shows newest eight and calls `forget-desk-memory`; Agent sees recent digest and searches all via `desk_memory_search`. Per-desk scope is enforced in Host from native Session membership.
- **Understanding has two layers.** Links: create triggers transient `linkMeta.pending`, immediately responds, then Host web fetch extracts title/description/readable text with regex HTML cleanup and caches `ready`/`failed`, mirroring a gist to shared memory. No model called for first look. Agent understanding: manifest, `desk_look`, refs and `desk_read_note` expose image path/link URL; prompt asks Agent to use `read_image` / `web_fetch`, then `desk_describe` stores bounded `understanding` and upserts memory. Both surface on cards as described. State keeps only `ready`/`failed` linkMeta.
- **State v5.** `desks` is an object keyed by native `workspaceId`, each slot `{notes, refs, tasks, memory}`. No `name`, `sessionIds` or `activeSessionId` in a slot; `activeWorkspaceId` is only last opened tab id; DSH live registry is authoritative. Normalizer keeps valid notes/objects/refs/tasks (non-empty sessionId), clamps strings/geometry, keeps only existing note deliverables, generates free positions for missing paper geometry, keeps valid understanding/linkMeta and is idempotent. `archivedDesks` holds full removed desk slots plus `archivedAt`, last title/path/sessionIds; `workspaceMeta` is recovery snapshot only. Host archives missing workspaces on reconcile; deleting a note clears task deliverable refs and object-sourced memory. v4 is intentionally reset to `.broken-<timestamp>`, never migrated.
- **Host/client boundary.** Do not style DSH's embedded conversation DOM; only our `.omd-chatwin`, header, refs strip and hint are styled, and host theme tokens remain untouched. Our styles live in the embedded CSS string in `client.js`; semantic token names (`--omd-ink`, `--omd-faint`, `--omd-blue`, `--omd-paper`, `--omd-border`, `--omd-hairline`, `--omd-lift`) are the maintained source of truth if prose drifts.
- **Furniture.** Window geometry lives in `localStorage` under `on-my-desk:windows:v2`; `settleWindowRects` clamps on hydration/resize without exceeding 448px in normal mode. Task card positions persist in Host state via `move-task-paper`. Fresh renderer opens no windows. When dock opens a chat with none open, it prefers the latest non-empty conversation over a blank Session; blank sessions are hidden from recent tray rows.
- **Tests.** `npm test` covers the pure store and Host smoke paths; `node --check client.js index.js lib/store.js` checks syntax. Keep `DESIGN.md`, `PRODUCT.md`, `README.md` and UI copy in sync with any further visual change.
