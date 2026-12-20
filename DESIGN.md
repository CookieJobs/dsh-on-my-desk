# 桌上 · Design

The desk is a daylight stationery studio inside DeepSeek Harness: a warm, quiet work surface where notes, pictures, link cards, app entries, task papers, several floating conversations and a shared desk memory sit together. The chrome is paper and ink, with one cobalt seal and one warm spark. It exists to hold the surface still — flat, readable, almost nothing else.

## Brand mark

- **The tile**: a small cobalt seal (`#315cee`, a darker lower half `#1e43c8` at 58% to imply thickness), an ivory desk (`#fffcf4`) with two legs, and a single butter-yellow spark (`#ffe08a`) above it. At 26px in the top bar it reads as a place where something is being worked on; at 20px in DSH's sidebar rail the colour makes it findable among monochrome icons.
- **The spark**: the same four-point star, now drawn as one solid silhouette with a smaller echo beside it, is the icon for 对话, the chat header, the empty state and the dock. One spark language instead of three unrelated "AI" glyphs.
- **The plugin icon** (`icon.svg`) repeats the tile at 128px with the small echo from the same family. It can carry a gradient because it is loaded as an image; the inline mark cannot (see Implementation notes).
- **Task switch**: a bulleted list glyph (three dots + three lines, the last one shorter), not a hamburger — it opens a list of work, not a menu.

## Foundations

### Colour

Warm paper is the product's own colour world, committed rather than neutral grey. Cobalt is the only accent: it marks the primary action, the current desk, the active window, the Agent, a running task and the spark.

| Token | Hex | Use |
| --- | --- | --- |
| canvas top | `#f9f6ec` | desk light, upper-left |
| canvas mid | `#f5f2e8` | desk body |
| canvas deep | `#f0ede1` | desk falloff, lower-right |
| paper | `#fffdf8` | current tab, dock, tray, dialog |
| ink | `#20242d` | titles, note text |
| ink-2 | `#5a5e68` | secondary copy, counts |
| blue | `#2e57e8` | primary action, active desk stroke, Agent, live state |
| blue-deep | `#2548cf` | pressed button, lower stop of the primary gradient |
| warm rule | `rgba(44,36,16,.13)` | top bar separators, field edges |
| note butter | `#ffeba2` | seed note |
| note mint | `#dcf0d8` | seed note |
| note sky | `#dae9ff` | Agent / seed note |
| note blush | `#ffe2d8` | note colour 3 |
| note ivory | `#fffef8` | note colour 4 |
| link paper | `#fffdf8` | link card and the ivory draft paper |
| app lavender | `#ece8ff` | application-entry card (lavender tint, white wash on top) |
| photo mount | `#fffdf9` | picture card; picture well is `#f4f0e7` |
| writing wash | `rgba(46,87,232,.085)` | “Agent 正在写…” badge and pulsing dot |
| task paper | `#fbf8ef` | task slip; waiting is warmed to `#fffaf0`, failed/interrupted to `#fcf7f1` |
| task inks | `#2843b5` / `#8a5a12` / `#2c6f57` / `#9b3d2c` | running / waiting or interrupted / done / failed state text |
| task dots | `#315cee` / `#d5942c` / `#3c9475` / `#bf533c` | running (pulse) / waiting / done / failed; interrupted is a hollow `#c98a2e` ring |
| understood tag | `rgba(46,87,232,.085)` | tiny 9px “理解” label on link/app excerpt and picture insight; indigo wash on app cards |

- Body ink on any note tint is ≥10:1. Placeholder / note meta uses `#5d5a50` (≥5.6:1 on every note tint), never low-opacity grey.
- Secondary copy on the canvas is `#5a5e68`; it clears 5.6:1 on both the lightest and deepest desk tones.
- No text relies on opacity below 55% for its only signal. Delete controls stay quiet until intent: the note × appears on note hover / focus-within and reaches full contrast on direct hover or keyboard focus; its accessible name is always present. Native control chrome never leaks into the desk.
- The warm surface carries one soft directional light (radial top-left, falloff lower-right, one faint diagonal sheen). No texture image, grain filter or animated gradient.
- The tray veil is a 7% warm ink wash, not a black modal scrim.

### Typography

One family for working UI: `-apple-system`, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, with real weight contrast. Songti / Noto Serif is saved for the empty-desk headline.

| Role | Size | Weight | Notes |
| --- | --- | --- | --- |
| desk tab | 14 | 500 / 600 current | 32px high, 11px side padding, 2px gaps; 18px cobalt dash under the current one |
| top-bar wordmark | 14 | 600 | 0.07em tracking, beside the 26px tile |
| task switch / note count | 12.5 | 500 | tabular numerals for the count and task badge |
| note body | 17 | 400 | 1.75 line-height, 20px side gutter |
| note / chat metadata | 9.5–12.5 | 500–600 | badge, refs, task sub-lines |
| object title | 14 | 600 | one line, ellipsis; link, app entry and picture caption use 11.5 for the secondary line |
| object secondary | 11.5 | 400 | domain under a link title; picture caption; 1.5 line-height |
| kind tag | 9.5 | 600 | `链接` / `应用入口` / `图片`, 0.05em tracking, quiet paper chip on the object bar |
| task paper title | 15.5 | 600 | 1.45 line-height, wraps; status dot + 10.5px meta below |
| task step / question | 12.5 / 12 | 400 / 500 active | 14px mark + text; active step is ink 500, done muted, failed brick; question is 12px/1.55 in a warm box |
| task outcome / error | 12 | 400 | up to 3 lines; error sits in a faint brick wash |
| chat title | 13 | 600 | 0.02em tracking, single-line ellipsis |
| chat state / hint | 12 / 13 | 400 | never the only carrier of primary information |
| tray task title / sub-line | 13 / 11.5 | 400 | title truncates, sub-line carries desk + progress + state + time |
| tray heading | 11 | 600 | 0.08em tracking, section label, not a button |
| empty-desk headline | 32 | 600 | serif, 1.3 line-height |
| empty-desk lede | 14 | 400 | max 32ch, 1.85 line-height |

Chrome scale steps stay between 1.08 and 1.25. Chinese copy uses natural punctuation. Labels are plain verbs or nouns: 对话、写便签、任务、引用、记住的事.

### Space & shape

- Base unit 2px. Top bar: 60px min-height, padding `12px 24px 8px 22px`, a 1px gradient hairline at its lower edge that fades toward the right. Brand tile 26, gap 10. Tabs 3px apart. Rule 1×16 with 14/15px margins.
- Tabs: `height 32`, `padding 0 11px`, radius 8. No leading dots, no pill at rest: the current tab is marked by one 18px cobalt stroke (2px high, radius 2) sitting 3px above the tab's bottom edge, centred under the label. Hovering another tab draws a 12px warm-ink dash in the same position.
- Task switch: 32px tall, radius 8; hint of a warm paper wash on hover; count line gets a 14px left margin and a 1px hairline separator.
- Notes: radius `4 5 9 3px`, 30px handle strip, 20px body gutter, deterministic tilt `±0.44°`.
- Link / app cards: paper shell, radius `4 5 9 3px`, default `292×112` so a fetched excerpt or understanding fits as a third text line; allowed `220–420` wide and `82–180` tall. The top strip is only 28px high; the whole body below it is the link target. Bounds mirror `lib/store.js`.
- Picture cards: same paper shell; default width about 300 (auto from aspect: 300 wide / 264 narrow / 220 tall), height follows aspect plus a caption strip; with an understanding caption the strip grows by one line (and the image well keeps `flex: 1`); clamped `140–460` on creation and `130–620` when resized; allowed width `180–520`.
- Writing paper: starts at 300px tall, grows with content to the 620px ceiling; the body textarea keeps the standard 17px / 1.75 rhythm while read-only.
- Task paper: 292px wide, natural content height (store estimate 150–480px is used only for placement / `fitDesk`), deterministic tilt `±0.44°`; current bar 30px, body padding `0 14px 12px 15px`, steps 24px each, action buttons 28px. It sits in the scene at `z=2` above notes, lifts to 60 while dragged.
- Dock: content width up to `max-content`, `max-width: calc(100% - 24px)`, 5px padding, 4px gaps, 1×18px separator; wraps onto a second line rather than hiding any action. Link dialog: 388px sheet with two labelled inputs.
- Conversation sheet: radius 20, 448px wide. Default placement: right inset 22, top 14; height fills the stage. Each further window cascades 26px left and 22px down (wrapping after four columns / five rows). Narrow stage (<1120px) gives the active window the full stage instead of the split.
- Task tray: 360px max (screen − 36), inset 18 from the right, 52 from the top; radius 16.
- Dialog: 364px sheet, radius 16. Toast: ink pill above the dock. Nothing is a generic rounded-16 card unless it is a floating sheet.

## Layout

```
┌ top bar ──────────────────────────────────────────────────────────────────┐
│ [seal] 桌上 │ DSH 工作区 tabs →              ≡ 任务 2 │ 4 件物品   │
├ stage ────────────────────────────────────────────────────────────────────┤
│   [notes, scaled into the desk frame]          ┌ conversation window ┐   │
│                                                │ spark title  +  ×  │   │
│                                                │ 引用  [note] [×]   │   │
│   ┌─ ✦ 对话  写便签 │ 图片 链接 应用入口 ─┐      │ hint / transcript  │   │
│                                                └────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

1. The top bar is chrome only: brand, native workspace tabs (current one carries the short cobalt stroke), task switch + object count. No breadcrumbs, no duplicate note icons per tab. The tab labels, order and membership come from DSH's live workspace list; there is no plugin-controlled plus / rename / delete. The count reads “N 张便签” while every object is a note, and “N 件物品” as soon as a link, app entry or picture is on the desk. The task badge counts **open real tasks** across workspaces (running, waiting, failed or interrupted), not conversations. The hairline below it belongs to the desk, not to DSH.
2. With any conversation open, `fitDesk` fits the desk frame **and visible task papers** into the remaining width left of the 448px sheet + gutter. With no window open, the frame caps at 1.04× and centres. Notes stay individually draggable/editable within the 1120×760 scene; task papers add their own footprint.
3. Dock: 36px buttons inside a 5px-padded bar (16px radius, blur 14px); **对话**, **写便签**, a hairline separator, then **图片**, **链接**, **应用入口** — all five direct, no popover. It is centred in the remaining desk area when a window is open, or in the stage when compact; if its content is wider than its max-width it wraps as a whole bar (the separator travels with the add group). Compact mode hides the scene and dock and lays the active window over the whole stage.
4. A fresh desk stays quiet: opening the panel does not force a blank conversation over the notes. The dock, a tray row, a task paper's open-conversation button, or a blank double-click opens one.
5. The tray is a root-level overlay above the top bar and desk with a 7% veil; a click anywhere outside or Escape closes it.

## Components & states

### Brand tile and rail icon

- Flat solid layers in the inline SVG: cobalt tile, darker lower band, 1px white 17% inner edge, a short white gloss arc at 30%, ivory desk, butter spark. No inline gradient references.
- Top bar: 26px, `filter: drop-shadow(0 2px 3px rgba(31,60,190,.24))` for a gentle lift. Sidebar: 20px, no shadow, sits inside DSH's own 36px rail button (its grey active halo remains host chrome).
- `icon.svg` is a 128px rounded tile (radius 33) with a true cobalt gradient, sheen and a quiet second spark.

### Desk tabs

The tabs are the native DSH workspaces, rendered typographically rather than as boxed controls. A boxed pill — even a softly shadowed one — reads as a stray form button on the quiet paper header, and a blue bullet before the label reads as a status light rather than a place. The current workspace's desk is therefore an **ink label with one short cobalt stroke**. Long titles truncate; the tooltip carries the workspace path. Adding, renaming, reordering and deleting happen in DSH, and the strip follows its live projection:

- **Rest**: no fill, no border, ink-2 label, weight 500, no leading mark.
- **Hover (not current)**: label darkens to ink; a 12px warm-ink dash (42% ink, 2px high) opens out under it over 200ms (`cubic-bezier(.22,.75,.25,1)`). Nothing gains a box, ring or weight change. It is a quieter echo of the current stroke, so the eye learns the grammar at once.
- **Current**: ink label at weight 600 with a centred 18px cobalt dash, fully opaque. Hovering it changes nothing; the stroke stays cobalt and stays longer than any hover mark.
- **Press**: label steps one tone darker for the duration of the click; no bounce.
- **Add (`+`)**: 30px rounded square (radius 8), quiet ink glyph; hover / press is a borderless warm paper wash (`rgba(255,252,245,.62 / .9)`), icon 16px at 1.9 stroke.
- Labels keep the same metrics between states, so switching tabs only changes weight on CJK glyphs (same advance width) and never shifts the row. There are no dots to fade out. Focus-visible is the shared 2px cobalt ring outside.

### Task switch

An action rather than a place, so it gets a softer cousin of the tab treatment: ink-2 bullet-list glyph + label; hover is a borderless warm paper wash (`rgba(255,252,245,.62)`); while `aria-expanded="true"` it settles onto translucent paper white with a single low soft shadow (no outline ring). The **open task count** sits in a 16px cobalt pill after the label. The object count is quiet `ink-2`, separated by a hairline. Hover does not change the label's weight.

### Notes

- Paper surface: tint + a white 26% top-left wash over a 154° gradient; radius `4 5 9 3px`; shadow stack is a 1px contact shadow, a 3px lift, and a 30px ambient falloff.
- Hover lifts the whole paper 1.5px and deepens the shadow. A focused note (`is-focused`) keeps its position and carries a 2px 42% cobalt ring around the paper. A dragged note (`is-live`) lifts 1px, gets a thin cobalt ring and a large soft shadow; every empty chat window shows a dashed cobalt drop-zone outline while a note is live. The drop target wins on pointer-up if the note's bar is over a window.
- Handle strip: colour dot cycles paper colour (12px visual: ring + inner highlight + tiny contact shadow, scaling 1.14 on hover, with an invisible 26px circular hit area), a 22px grip line at 16% ink, an Agent badge (9.5px, pill, cobalt ink), and delete — a 24px button holding a 12px ink cross. The × is opacity 0 at rest, 62% on note hover / focus-within, and reaches full ink over a circular 8.5% ink wash only when directly hovered, pressed or keyboard-focused. Both note buttons are reset with `appearance: none; border: 0; background: none; padding: 0`; without this reset the browser's native grey button chrome showed through (the old boxed ×), because notes live outside the `.omd-ui` wrapper. The resize corner is a 22px hidden-but-focusable target with a 6px L mark.
- Body: caret is cobalt; selection is 20% cobalt; placeholder is ink-soft `#5d5a50`.

### Link and app-entry cards

- Same paper shell, tilt, hover lift, focus ring, live-drag ring and resize corner as a note, so they behave like objects on the same desk rather than embedded widgets. A 28px bar holds a tiny kind tag (`链接` or `应用入口`), the centred grip line and the shared `×`; the bar is the drag handle and the drop-to-quote target.
- **Link**: paper white `#fffdf8` with the same white top-left wash. Body row: 38px rounded-square glyph tile (`rgba(46,87,232,.09)`, cobalt link glyph), title 14/600 ellipsised, domain 11.5 under it (host without `www.`), and a quiet 12px up-right arrow at the far right at 46% ink. Hovering the row lifts the glyph tile to 13% cobalt and the arrow to 90%, sliding it 1px up-right — the only movement inside the card. A keyboard focus draws the cobalt ring inside the row.
- **App entry**: same geometry on lavender `#ece8ff`; glyph tile and app glyph step to indigo (`#5342c2` on a 12% indigo wash); the row's hover wash is a little lighter so the lavender still reads. It is a web shortcut with a distinct material, not a new kind of window.
- The whole row is a real `<a target="_blank" rel="noopener noreferrer">`; the title attribute says `打开《…》`. Text is never a drag handle, so clicking a link never fights a drag. A long title truncates once; the URL is visible as the domain line and in the full title tooltip.
- **Third line = what we know about the page.** After the domain, the card can carry one 11px truncated line inside a nowrap flex row:
  - a cached fetched-page description / excerpt (plain `#666b75`), so a link arrives already slightly understood;
  - once the Agent records its own understanding, the same line is prefixed by a tiny 9px/600 cobalt **理解** tag on a pale wash (indigo on app cards), with the full text in a title tooltip;
  - while the background first read is in flight: quiet `正在读取网页…`; on failure: warm brick `网页没能读取` (error text in tooltip; `web_fetch` remains available to the Agent).
  The default 112px card is tall enough for all three lines; a user-shrunk card clips the optional third line gracefully through the row's hidden overflow, never the title.

### Picture cards

- Mounted like a small print: ivory paper (`#fffdf9`), top bar with the `图片` tag and grip, a `#f4f0e7` well with 8px side margins, and a caption strip with a 12px picture glyph and the filename in 11.5px muted ink. When the Agent has recorded an understanding, the strip gains a second, indented line: a 9px **理解** tag and the understanding at 11px/1.5, single-line ellipsis with the full text in a tooltip. The image well stays `flex: 1`, so the print shrinks a little to make room rather than the paper growing unexpectedly. The `<img>` uses `object-fit: contain` so no crop hides part of a screenshot; `-webkit-user-drag` is off and selection is disabled.
- Image bytes are fetched from the plugin's own asset route as a blob and shown from an object URL, then revoked when the card unmounts. While it loads the well shows one quiet 11.5px line (`正在展开图片…`); if the file is gone it says `图片暂时打不开` in a warm brick tone. No shimmer or large skeleton.
- The card can grow wide or tall within its bounds; the image fills whatever well the frame leaves. The caption stays a single truncated line.

### Writing paper and the “Agent 正在写…” state

- A draft note is the same paper and textarea. While its owning Session is running, the paper gets `is-writing`: the textarea is read-only (so a click cannot fight the writer), and the Agent badge in the handle strip becomes a pale cobalt pill with a 5px pulsing dot and the label **“Agent 正在写…”** (9.5px, same type as `Agent`). The dot is the only movement; the text itself still appears in whole appended chunks as the Host state polls, not letter by letter.
- The draft’s paper grows with each append; `fitDesk` re-centres the scene, so the page visibly gets taller as it fills. Dragging and resizing remain available while writing; the resize corner is not blocked.
- When the owning Session stops, the `is-writing` class and badge drop back to the ordinary `Agent` chip on the next sessions refresh; the same textarea becomes editable, and the first edit saves normally. If the writer called `desk_finish_note` first, the paper was already a normal editable Agent note while the session finished.
- An empty draft shows the quiet placeholder `正在起笔…`; non-empty drafts keep the real body.

### Dock add actions and link dialog

- **No add menu.** The former `放上桌` popover and its three glyph-tile rows were removed; `图片`, `链接` and `应用入口` are three ordinary dock buttons after a 1×18px separator. Each keeps its own toolbar tooltip (`选一张本机图片放到桌上`, `贴一个网址`, `把常用网页应用放在桌边`) and is a full 36px-tall target with a 15px line icon + label. `图片` opens the hidden local file input directly; `链接` / `应用入口` open the same dialog in link or app mode. No state, outside-click listener or menu role remains for the popover.
- **Link / app dialog**: same veil and sheet as the new-desk dialog, 388px wide. Two labelled fields: name (optional; placeholder explains it defaults to the domain) then URL (required, `inputmode=url`, no autocapitalise / autocorrect / spellcheck). Labels are 12/500 ink-2 above the existing 40px borderless-ish input. Submit is the cobalt primary **放上桌**, cancel is the ghost. The URL field focuses first for links and the name field for app entries. Validation is client-side but mirrors the Host rule: a bare domain gets `https://`; only http(s) URLs pass. A bad URL shows a 12px brick line below the fields, marks the input invalid and keeps the dialog open; nothing is posted. On success the dialog closes and the new card is placed by the Host.

### Task papers

- A task is a paper slip in the same stationery world: `292px` wide, natural height, a deterministic `±0.44°` tilt, paper `#fbf8ef` with a white top-left wash, radius `5 6 10 4px`, a 1px contact shadow plus a soft ambient; hover lifts 1.5px, dragging (`is-live`) lifts 1px with a thin cobalt ring and a large soft shadow. It sits at `z=2` (notes are `1`; a live drag goes to `60`), so it reads above the notes without becoming chrome. Waiting warms the paper to `#fffaf0`; failed / interrupted to `#fcf7f1`.
- Bar (30px, the drag handle): a 12px bullet-list glyph + 9.5px/600/0.07em **任务** tag in a pale cobalt chip, the shared grip line, and the shared 24px `×` (0 opacity at rest; 62% on paper hover/focus-within; full on direct hover/focus). The × only **hides the paper**; the task remains in the tray (an unfinished or finished-with-deliverable task comes back if the Agent updates/hides false). No resize corner: a task slip is sized by its content.
- Body: 15.5px/600 title (wrap, anywhere), a 10.5px metadata row with a 6px status dot + state label, `done/total 步`, and **第 n 次** once retried. Steps are an `<ol>` of 24px rows: a 14px mark + 12.5px text. Pending = hollow warm-grey ring; active = pale cobalt ring with a pulsing 5px cobalt dot and ink 500 text; done = solid cobalt with a 10px white check and muted text; failed = solid brick with a 9px white × and brick text; skipped = warm ring with a 6px dash and quieter text. A step's optional note is its tooltip, not extra visible copy.
- Waiting question: a warm `rgba(213,148,44,.1)` box with a 9.5px **等你确认** tag and up to 3 lines of 12px question. Outcome: up to 3 lines of 12px result; failure: a faint brick wash with the reason. Deliverable: a full-width 8px-radius row with a note glyph, 10px **交付物** label, the note title truncated and an arrow — clicking focuses that deliverable note's textarea on the desk. Footer actions are 28px pills: cobalt primary **重试 / 继续 / 去回复** only when relevant, and a quiet **打开对话** secondary (never alongside 去回复). Running task papers have only 打开对话.
- Status text and dot are not colour-only: every state is written. Failed and interrupted papers show 重试 / 继续; the delay for `failed` comes from the Agent's `desk_task_fail`, while `interrupted` appears when a stored `running` task's owning Session is no longer running.

### Task tray rows, shared memory and global memories

- Task tray rows are real task objects across all desks: full-width main button (status dot at 5px top margin, 13px truncated title, 11.5px sub-line with desk · progress · state · time) + compact right-side actions. Dots: running cobalt pulse, waiting amber, failed brick, interrupted hollow amber ring, done cool grey-blue. Actions are 26px pills: **重试** in soft brick for failed, **继续** in soft cobalt for interrupted, **去回复** for waiting; these sit beside the row rather than inside the main button, and the row wrapper owns the warm hover wash. Completed, failed and interrupted tasks expose a quiet 24px `×` at 55% to remove the record (not the deliverable note). Running and waiting tasks do not. Unfinished tasks come first (max 10 shown), then a 10.5px **已完成** subheading and up to 6 done tasks. Empty task section says where tasks come from in one quiet line.
- **Conversations** remain a separate tray section (same paper rows as before, max 10; running first). A task row and a conversation row both open the owning conversation; the difference is that tasks carry state, progress, retry and removal.
- **桌上的共同记忆 · N 条** is its own section for the active desk: the latest 8 entries in the existing memory-row material (12.5px wrapping text, 20px `×`), with a quiet line saying how many older entries remain and that the Agent can search them. Removing one uses `forget-desk-memory`; there is no inline editor. An empty state names the three ways entries arrive (reusable conclusions, understood images/links, finished tasks).
- **记住的事** stays the last section for cross-desk explicit memories, visually identical to the previous build; the two memory sections are distinguished by heading and scope copy, never by new colours.

### Reference chips for non-note objects

The strip in a conversation window keeps its 24px chip. A link uses the link glyph, an app entry the four-square app glyph and a picture the frame glyph; a note keeps the folded-paper glyph. Each glyph is cobalt at 11px and can be removed with the same 17px `×`. The strip label and chip contents never change size when a non-note is referenced.

### Dock & icons

- Container is paper at 90% with `backdrop-filter: blur(14px) saturate(1.08)`, an inset top highlight, contact + ambient shadows. It is composition chrome, not a card in the scene.
- Primary **对话**: cobalt vertical gradient (`#3a67f4 → #2e57e8 → #294fda`), inset highlight, cobalt shadow, white text and the solid four-point spark with its small echo. Hover shifts the gradient a step deeper, press deeper again.
- Secondary **写便签**, **图片**, **链接**, **应用入口**: transparent until hovered; hover is a warm `#f5f0e4` fill with ink text; active `#eee8d9`. The three add actions are 13px labels with 15px line icons (image frame, chain link, four-square app), 6px gap and slightly tighter padding; they share the same quiet material rather than sitting in coloured tiles. The 1×18px separator at 12% ink visually groups the two work actions apart from the three add actions. On narrow stages the whole bar wraps in place; no action is hidden or moved into a menu.
- Empty-state and dialog primary actions reuse the same cobalt gradient + layered shadow as the dock, so there is one primary-blue material in the product. The tray's new-conversation button is deliberately a soft-cobalt pill, one step quieter than the dock.

### Conversation window

- Sheet: 20px radius, `#fffdfb`, inset top highlight + 3-layer shadow. Active window (`is-active`): 1.5px 24% cobalt outer ring plus a deeper ambient. Inactive windows only have the paper shadow. Clicking anywhere raises the window.
- Header (12/10/11/16 padding): cobalt spark + 13px/600 title (single-line ellipsis, max 62% of header), live state slot only when running (`正在工作…` or host activity text, 6px pulsing cobalt dot), then two 28px icon buttons: `＋` new window and `×` close. Hover/press states are the warm cream chip; focus-visible is the standard 2px cobalt ring outside. Body drag uses pointer capture; header shows grab/grabbing cursor and never selects text.
- References strip: `#fbf8ef` band between header and body, 1px bottom hairline, 8px padding. Label 11px tracking, then chips 24px high (radius 7, paper bright, hairline), each with an 11px cobalt glyph chosen by object kind, truncated title, and a 17px `×` target that gets a 9% ink wash on hover.
- Hint (blank session): centered at 29% height, cobalt spark 22px, 17px/600 title, 13px body, 11.5px secondary line for the drag-ref tip. All pointer-transparent. Once a message is sent the host transcript takes over; DSH's DOM is never styled.
- Loading / error inside the sheet: 12.5px quiet text; errors in brick `#9a3d2d`.

### Task tray & memories

- Overlay opens under the task switch: 360px, paper, 16px radius, 3-layer shadow, 160ms fade; 7% warm veil behind. Header 13/10/9/18 with title and 26px close button.
- Sections separated by 7% hairlines; headings are 11px/600/0.08em. Conversation rows are full-width buttons: 8px padding, 9px radius, 8px status dot (5px top margin), title 13px ink + sub-line 11.5px ink-3. Hover is a single warm `#f6f2e6` wash — no border, no lift, no weight change. Running chats use a pulsing cobalt dot; recent chats use a cool grey dot; task dots and actions follow the task tray specification above. Subtle subheadings (10.5px/600) and “还有 n …” notes use quiet ink with 8px side margins; an empty section uses one quiet sentence, never "暂无数据".
- Memories: 5/8px rows, 12.5px wrapping text (anywhere), and a 20px `×` at 55% until hovered. They are plain text, no bullets.
- Archived desks: shown only when there is one, under a small heading `归档的桌 · n`. Each is a quiet paper-inset row: title, `n 件物品 · n 个任务`, original path, and a soft-cobalt **找回这张桌** button. It asks the Host to re-register the original directory with DSH, move the desk to the new `workspaceId`, and reattach the last-known Sessions. Failure is a toast; the archived row stays. The tray never offers delete or export here.
- Footer: 8/10/10 with hairline; **新对话** is a 34px full-width soft-cobalt pill (`rgba(46,87,232,.08)`, deep cobalt text) that deepens to 14% on hover. It is secondary to the primary dock button: the tray is for resuming, not for launching a takeover.
- Rows and memory delete are real buttons with titles/aria-labels; Escape closes the tray.

### Empty desk, dialog, toast, loading

- **Empty desk**: serif 32px/600 headline, one 14px line (max 32ch), two actions — cobalt primary **开始对话**, ghost **写一张便签** (1px warm ring, no fill). No illustration, fake notes or generated sample copy.
- **No workspaces**: the root keeps only the brand header and a quiet centred empty state, “还没有 DSH 工作区”, telling the user to add one in DSH. There is no plugin “new desk” dialog; the link / app dialog uses the 388px sheet material and is unchanged.
- **Toast**: ink `#20242e` pill, 12.5px light paper text, 10/14px padding, 10px radius, above the dock; role=status.
- **Loading**: three tilted tinted note skeletons (butter, mint, sky) with a slow sheen, plus a quiet caption; no spinner.

## Motion

- 120–280ms ease-out curves: hover/press 120–160ms, tray/fade 160ms, task paper drop 280ms (same drop as a note), sheet in 260ms, scene refit 260ms, task paper hover lift 220ms. Only live dots pulse (1.05s, 32% → 100% opacity): running task-paper status dots, an active step's inner dot, running tray task dots, running chats, and the draft badge. The writing badge uses the same pulse as a running task.
- Motion tells only: a note entered, a sheet arrived, a state is live, a toast came. No page-load choreography, no idle floating. The note drop uses `animation-fill-mode: backwards` so its `translate` releases after landing and the hover lift can still work.
- `prefers-reduced-motion: reduce` removes transitions/animations, the pulse (including the writing badge, task status dots and the active-step dot), the note / task-paper lift and scene transition. A writing draft still reads “Agent 正在写…”, a running task still reads “进行中” and an active step still has its ring, without dot animation.

## Accessibility

- Every interactive element is a real `button` (or `<a>`, the note textarea / dialog inputs) with a bilingual accessible name, title where icon-only, and visible `:focus-visible` (2px cobalt, 2px offset) in chrome. Desk tabs carry `aria-current="page"`; the task switch carries `aria-haspopup="dialog"` and `aria-expanded`; there is **no `role="menu"` popover** — the five dock actions are plain named buttons. The tray is `role="dialog"` and closes on Escape; the shade is a click target. The hidden file input is `aria-hidden`, `tabindex="-1"`, display none — the visible dock **图片** button is the named control that opens the picker.
- The note textarea is labelled 便签内容 / Note text; focus is shown by the ring on the whole paper. A draft being written exposes `readOnly` and the visible “Agent 正在写…” text; the state is never carried by the pulsing dot alone. The resize handle and bars are `aria-hidden` decor; delete is reachable by tab and shows on focus-within.
- Link and app-entry cards expose a real link row with its title as the accessible name and a tooltip `打开《…》`; the arrow and kind tag are decorative. Picture cards give the `<img>` the filename as alt text and show the same name in the caption; loading and failure are text, not colour-only states. The link dialog is `role="dialog" aria-modal="true"` with a labelled title, both inputs labelled (`名称`, `网址`), `aria-invalid` on a rejected URL, and the brick error line as `role="alert"`.
- Task papers are `role="group"` articles with an accessible label `任务：{title}（{状态}）`; their states, step states, waiting question, result and failure reason are all literal text, not only dots or colors. Steps are an ordered list; their marks are `aria-hidden` decor. Each paper's `×` (收起任务纸), primary action (重试 / 继续 / 去回复), 打开对话 and 交付物 are distinct real buttons inside the paper, reset from native chrome, each with a 2px cobalt `:focus-visible` ring; the bar is the pointer drag handle and is not the only way to reach any action. The deliverable button focuses that note's textarea after the state has been updated.
- Tray task rows split the main open button from the sibling retry / continue / reply / remove buttons, so no button is nested in another. The remove `×` is labelled 移除任务记录 and appears for done / failed / interrupted / waiting tasks (a waiting task is idle on the user and can be dismissed); only running tasks have no remove control. All task and memory removal controls have titles and aria-labels, and the memory delete is a real 26px button.
- Status is never a dot alone: a live task also changes the title/state text in its window and has a labelled running section; a writing draft also shows the literal “Agent 正在写…” label; a task paper writes 进行中 / 等你确认 / 失败 / 已中断 / 已完成 next to its dot; the current desk differs by weight, ink and a longer cobalt stroke. The note / task-paper × and the colour dot have real 24–26px hit areas and visible `:focus-visible` rings; the × becomes fully opaque on keyboard focus.
- Contrast: body text and labels clear 4.5:1; touch targets for icon buttons are 26–36px with 2–10px separation; the capture-the-event shade is not focusable and Escape is the keyboard way out.
- Reduced-motion rules cover every keyframe and the new hover/lift transitions.

## Implementation notes

- **No inline `url(#gradient)` in the app.** DSH's document base URL makes fragment paint references resolve outside the page, so inline brand layers must be flat hex fills with alpha. Gradients are fine in `icon.svg` because it loads as its own image document (and in CSS backgrounds, which are document-relative). The sidebar PanelIcon and top-bar BrandMark share `brandTileChildren()`.
- **Mixed object list.** Every paper on the desk lives in `desk.notes`; `kind` is `note`, `link`, `app` or `image`. Notes keep the old shape and gain optional `draft` / `draftSessionId`; the client picks `NoteCard` or `ObjectCard` by kind. Geometry clamps for each kind live in `lib/store.js` (`shapeObject`) and the client mirrors them for live resize. `fitDesk`, refs, drag-to-quote and delete are kind-agnostic.
- **Pictures stay out of JSON.** The Host sniffs the uploaded bytes (PNG / JPEG / GIF / WebP only, no SVG) and writes `$DSH_HOME/on-my-desk/assets/<id>.<ext>`; the state keeps metadata only. `ObjectCard` fetches `GET /on-my-desk/api/asset/<id>` as a blob and uses an object URL, so the `<img>` never needs a bare unauthenticated URL. Deleting an object through the Host removes its asset file; removing a DSH workspace archives its desk and keeps image bytes for recovery.
- **Writing is a three-call conversation, not a client animation.** `desk_start_note` creates a draft note, `desk_write_note` appends at most 800 characters and grows the paper, `desk_finish_note` clears the draft flags. The client marks a draft as writing only while its owning Session is reported running, so a stopped turn leaves an editable half-finished page rather than a permanently locked one. A direct edit that lands on a draft also clears the draft flags in the store.
- **Prompt as part of the surface.** The Host's system-prompt section lists the current desk's objects (type, author, title, short gist / URL / dimensions, draft marker) every turn and tells the Agent to read relevant notes on its own; the same section carries the progressive-writing and reference rules. UI copy and prompt copy are written together so the agent-facing capabilities stay visible on the desk.
- **Real tasks are data, papers are a view.** `desk.tasks` contains independent task records (`sessionId`, title, brief, status, steps, waitingQuestion, summary / error, deliverableNoteId, paper {x,y}, paperHidden, attempts, timestamps). `TaskPaper` renders only tasks where `taskPaperVisible`: not hidden and either unfinished or a finished task whose deliverable note still exists. `fitDesk` receives the visible task papers as extra rectangles (using the same conservative height estimate as `lib/store.js`). The client derives `interrupted` from a stored `running` task whose owning Session is no longer running; `waiting` stays waiting until the Agent marks a step active. Retry / continue calls `POST /on-my-desk/api/task/retry`; the Host snapshots the task, marks it running, sends a continuation prompt through `sessionController.prompt`, and restores the snapshot if the prompt fails. Other stale running tasks in the same Session are turned into retryable failures so they do not all look active at once. The Host never executes tasks itself.
- **Shared memory is per workspace desk and keyword-searchable.** `desks[workspaceId].memory` entries hold text, tags, source and timestamps. `addDeskMemory` upserts object- and task-sourced entries in place (so re-describing a picture or finishing a task updates one entry) and dedupes explicit text. `searchDeskMemory` tokenises English/number runs as whole words and CJK runs into the full phrase plus bigrams, scores text + tags + source title, returns excerpts, and falls back to latest entries on an empty query. The client tray shows the newest eight and calls `forget-desk-memory`; the Agent sees a recent digest in the prompt and searches all via `desk_memory_search`. Per-desk scope is enforced in the Host because every tool resolves the workspace from the calling Session's native membership.
- **Understanding has two layers.** (1) Links: creating a link/app entry puts a transient `linkMeta: {status:'pending'}` on the object, responds immediately, then `enrichLink` asks the Host's `web` service for the page, extracts title / meta description / readable text with regex stripping (scripts, styles, nav, footer, header, aside removed; HTML entities decoded), caches `status:'ready'` metadata and mirrors a one-entry gist into shared memory. Failures cache `failed` + bounded error. No model is called for this first look. (2) Agent understanding: manifest, `desk_look`, refs and `desk_read_note` expose the image asset's absolute path and the link URL; the prompt asks the Agent to call DSH's own `read_image` / `web_fetch`, then `desk_describe` writes a bounded `understanding` on the object and upserts a shared-memory entry. Both layers surface on cards as the 理解 excerpt; pending / failed first-read states are explicit text. `lib/store.js` keeps only `ready` / `failed` linkMeta on reload, so a Host crash during fetch cannot leave a permanent pending spinner.
- **State v5.** `desks` is an object keyed by native `workspaceId`, each slot holding `{ notes, refs, tasks, memory }`. There is no `name`, `sessionIds` or `activeSessionId` in a slot. `activeWorkspaceId` is only the last opened tab id; DSH's live workspace list is authoritative. The normalizer keeps only valid notes/objects/refs/tasks (non-empty `sessionId`), clamps strings and geometry, only keeps a deliverable that is still a note, generates a free paper position when missing, keeps valid `understanding` / `linkMeta`, and is idempotent. `archivedDesks` holds full desk slots removed with their native workspace plus `archivedAt`, last seen `title`, `path` and `sessionIds`; `workspaceMeta` stores the same last-seen recovery snapshot and never drives active tabs, prompts or Session membership. The Host archives missing workspaces on reconcile, and deleting a note clears task deliverable references and object-sourced memory. v4 state is intentionally reset to `.broken-<timestamp>`, not migrated.
- Do not style DSH's embedded conversation DOM. Our layer is `.omd-chatwin`, the header, refs strip and our own hint; host theme tokens are untouched.
- `fitDesk` and window geometry live beside the constants at the top of `client.js`. Saved furniture stores wide-desk coordinates in `localStorage` under `on-my-desk:windows:v2`; `settleWindowRects` clamps them on hydration and on stage resize (never leaving a window wider than 448 outside compact mode). Compact mode derives full-stage rects at render time and does not mutate saved furniture. Task paper positions are **not** in that local furniture: they persist in state via `move-task-paper` so every renderer sees the same task slip.
- A fresh renderer with no saved windows opens none. When the dock asks to open a chat and none is open, it prefers the latest non-empty conversation over a blank Session; blank sessions are hidden from the tray's recent list.
- Colour/opacity values and the exact shadow stacks in `client.js` are the source of truth if this prose ever drifts.
