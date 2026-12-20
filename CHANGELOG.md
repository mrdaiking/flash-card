# Changelog

## 1.12.0 - 2026-12-20

### Features
- **✨ Fill from word** in the quick-add sheet: type a word or term in the first field and one tap drafts the Back (Vietnamese meaning plus chunks), Example (a real sentence with a Vietnamese translation) and Label. Japanese words and sentences get `漢字[かんじ]` readings. You review and tap Add; nothing is saved automatically.
- Needs no API key or LLM: `POST /api/fill` (behind auth) combines free public sources (Google Translate web endpoint with MyMemory fallback, Jisho, Datamuse, Tatoeba, dictionaryapi.dev, Yomi). Each source is optional, so one being down only leaves that part empty. Only the typed word leaves the server.

### Changes
- `routes/furigana.js` exports `furiganize()`, shared by the ふ✨ route and Fill.
- `scripts/check-fill.js` self-check (all outside services stubbed).
- Service worker cache bumped to v74.

## 1.11.5 - 2026-12-19

### Fixes
- Auto furigana (ふ✨) "Unauthorized": the route was mounted behind the cards auth, and the client called it without the login token. The client now uses `api()` (sends the token) and `/api/furigana` is behind auth again, so the server isn't an open proxy to Yomi.
- Furigana proxy parses Yomi's double-encoded JSON reply and times out after 25s instead of hanging on a cold start.
- Service worker cache bumped to v73.

## 1.11.4 - 2026-12-06

### Fixes
- Furigana proxy endpoint no longer requires authentication.

### Changes
- Service worker cache bumped to v72.

## 1.11.3 - 2026-12-06

### Fixes
- Auto furigana now uses a server proxy (`/api/furigana`) instead of calling the external Yomi API directly, avoiding CORS errors in the browser.

### Changes
- Service worker cache bumped to v71.

## 1.11.2 - 2026-12-06

### Features
- Auto furigana button (ふ✨) in the card editor format bar. Select Japanese text (or leave empty for the whole field) and tap to fetch readings from the Yomi API, inserting them as `漢字[かんじ]`. Needs a network connection.

### Changes
- Service worker cache bumped to v70.

## 1.11.1 - 2026-12-06

### Fixes
- Right-arrow LaTeX renders as a plain `→` in cards, so it displays even when KaTeX is unavailable (offline cold start, blocked CDN). Covers `$\rightarrow$`, `$\to$`, `\rightarrow` and `\to`; existing cards are fixed on display too.

### Changes
- Pasting into a card field converts those arrow forms to `→` as you paste (editor and quick-add).
- Service worker cache bumped to v69.

## 1.11.0 - 2026-12-06

### Features
- Deck screen search: a "Search this deck" field filters the deck's card list as you type. Matches front, back, example and Japanese furigana readings, highlights the hit, and keeps the query when you open a card and come back.

### Changes
- Service worker cache bumped to v68.

## 1.10.1 - 2026-11-26

### Fixes
- ```steps / ```map blocks without a closing ``` line now render as a flow / map instead of a plain code block (like any markdown code block, an unclosed one runs to the end of the text).

### Changes
- Service worker cache bumped to v67.

## 1.10.0 - 2026-11-26

### Features
- Flow and learning-map blocks for card backs. A fenced ```steps block (one `Title | subtitle` per line, optional ` ! note` on the last line) renders as arrow-linked steps with the last one highlighted; a ```map block (`Title | description | tag`) renders as a numbered list. Works in study, preview and dark/light themes.

### Fixes
- Study screen: the answer area now spans the full width instead of shrinking to its content.

### Changes
- Service worker cache bumped to v66.
- New self-check: `node scripts/check-diagram.js`.

## 1.9.0 - 2026-11-25

### Features
- "Image URL" button on the editor toolbar: paste any http(s) image link (even without a file extension) and it is inserted as a markdown image.

### Changes
- Service worker cache bumped to v64.

## 1.8.0 - 2026-11-18

### Features
- Several images per card: "Add images" picks multiple files at once. Two or more adjacent images render as a thumbnail grid; tap any card image for a full-screen lightbox (tap again to zoom).
- Screenshots and diagrams (PNG) stay PNG up to 1600px, falling back to JPEG above 500KB. Other images stay JPEG, now on a white background.
- Deck list: swipe right to delete (still confirms), swipe left to edit.

### Changes
- Existing cards open in Preview by default; `?edit=1` opens Edit directly (study pencil and swipe-left use it).
- Service worker cache bumped to v63.

## 1.7.0 - 2026-11-15

### Features
- Card search: 🔍 button on Today opens a search screen. Substring match over front, back, example and furigana readings (kanji, kana, ASCII; case-insensitive), results highlighted, filter by deck or favorites. The query stays in the URL, so Back from the card editor returns to the same search.
- `GET /api/cards/search` endpoint (`q`, `deck`, `favorites`, `limit`). Pasted base64 images are ignored for matching and stripped from results.

### Changes
- Search responses are not cached by the service worker (cache bumped to v62).
- `scripts/check-search.js` self-check.

## 1.6.0 - 2026-11-15

### Features
- Furigana button (ふ[]) in the format toolbar: select kanji (or leave the caret after them) and tap to get `漢字[]` with the caret inside the brackets. Tap again to remove the reading.
- Format toolbar in the quick-add sheet (the + button), applied to whichever field was focused last.
- YouGlish widget on study cards to hear real-video pronunciation examples.

### Changes
- Deploy script for the two-instance setup (`scripts/deploy.sh`).
- Service worker cache bumped to v61.

## 1.5.0 - 2026-10-16

### Features
- Move a card to another deck from the Edit Card screen (Deck picker). The card keeps its schedule and review history.
- Format toolbar under each card field: bold, italic, highlight, code, math, bulleted / numbered list, quote. Tap again to remove. ⌘B / ⌘I on a keyboard; ⌘Z undoes.

### Changes
- Service worker cache bumped to v58.

## 1.4.1 - 2026-10-09

### Fixes
- Streak, "Reviewed today", the Recap screen and the cards-added chart now cut days in the phone's timezone instead of the server's (UTC). A review at 1 am Tokyo time used to count for the previous day.

### Changes
- Service worker cache bumped to v56.

## 1.4.0 - 2026-10-09

### Features
- Progress: Week / Month / Year switch with reviews, average per day, days studied, estimated study time and retention.
- Progress: daily-goal calendar (ring fills toward the goal, check when reached). Goal in minutes, set in Settings (default 15).
- Progress: cards by deck, split Mature / Learning / New, with the deck language.

### Changes
- Replaces the 7-day chart and the 12-week heatmap. New Progress endpoints cut days in the phone's timezone (the server runs in UTC).
- Service worker cache bumped to v55.

## 1.3.2 - 2026-10-08

### Fixes
- Settings no longer loses the version line when the app is opened over plain HTTP (no Cache API there).

### Changes
- Service worker cache bumped to v54.

## 1.3.1 - 2026-10-08

### Features
- LaTeX math on cards via KaTeX: `$...$`, `$$...$$`, `\(...\)`, `\[...\]`.

### Changes
- Service worker cache bumped to v53.

## 1.3.0 - 2026-10-07

### Features
- Pull to refresh on Home, Deck detail, Stats, Recap and Settings. Also flushes offline-queued reviews. Not active on Study or the card forms.
- Furigana on cards, in both Anki (`漢字[かんじ]`) and Obsidian (`{漢字|かんじ}`) syntax.
- Furigana on/off switch on the study screen. Tap a word to peek at its reading while furigana is off.
- Obsidian-style Markdown on cards: bullets, numbered and task lists, highlights, bold, italic, quotes and headings.
- Card text boxes grow with their content.

### Changes
- Service worker cache bumped to v52.
- Recap screen restyled with day-grouped card lists; import screen restyled to match iOS.
- "New deck" button moved to the top of Today.

### Fixes
- Japanese text uses Hiragino Sans explicitly, avoiding hard-to-read fallback fonts.
- Deck setting split into language/font and a separate read-aloud toggle.
