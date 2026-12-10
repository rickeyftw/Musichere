# Tunes design system (grok6)

Tunes is a personal music player that lives on the phone. The design goal is **calm, legible, and fast**. Your music is the content, and the interface stays out of its way. Every screen answers one question: *what do I want to hear right now?* Everything else sits one tap deeper.

## 1. Research basis

| Source | What we took |
|---|---|
| Apple Human Interface Guidelines: Accessibility | Minimum hit target 44×44 pt. Text contrast at least 4.5:1 (3:1 for large text), and aim for 7:1 on small custom text in dark mode. About 12 pt between controls. |
| HIG: Typography (iOS text styles) | Large Title 34/41, Title 1 28/34, Title 2 22/28, Title 3 20/25, Headline 17 semibold, Body 17/22, Callout 16, Subhead 15, Footnote 13, Caption 12/11. |
| HIG: Tab bars, iOS 26 Liquid Glass | Five or fewer tabs. Search can sit at the trailing end as its own button. The Music MiniPlayer is a tab-bar accessory. Glass is a functional layer for controls and navigation, never for content, and it is used sparingly. Controls are capsules or circles that nest inside the device's corner radius. |
| Apple Music | Large-title screens, a "Home" built from rails, a Now Playing sheet with the controls low in the thumb zone, and lyrics plus queue in a bottom bar. |
| Spotify Encore | A "system of systems" built on shared tokens (color, type, motion, spacing, accessibility). One source of truth means every component inherits the same rules. |
| WCAG 2.2 | 1.4.3 contrast (AA), 1.4.11 non-text contrast 3:1, 2.3.3 / prefers-reduced-motion, 2.5.8 target size. |

## 2. Vision and information architecture

* **Home**: what to play now. A hero "Continue listening" card (it shows the current song with live progress), four quick actions (Shuffle all, Identify, Liked, Find music), then rails for Recently played, Liked songs, Playlists, Recently added and YouTube. An empty library shows onboarding instead.
* **Library**: everything you own. Large title, a search field, segmented filters (Songs, Albums, Artists, Playlists, Liked, YouTube, Needs check), and Play/Shuffle actions.
* **Search**: one field for everything. Live results from your library as you type, archive.org results when you submit, and links (archive.org, direct audio, YouTube) are recognised. When the field is empty it shows the Identify card and a Browse grid. The old "Archive" tab is merged in here.
* **Settings**: an index of grouped, icon-tiled rows (Listening, Look, Library, App). Each group opens its own page, so advanced items sit behind disclosure rows. Search settings filters everything.
* **Now Playing**: a full-screen sheet opened from the mini player. Large HD cover, title and artist, seek bar with ±15 s, transport controls in the thumb zone, and a bottom bar for Lyrics, Artist, Output and Up Next.
* **Identify** is one tap from Home and from Search.
* **Report a problem** is a bug button on every screen header, sheet and song menu. It is pre-tagged with where you were.

Every feature is reachable within two taps from a tab or the mini player. The test suite checks this.

## 3. Type

Font stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro", system-ui, "Helvetica Neue", Roboto, "Segoe UI", sans-serif` (SF Pro on iPhone, with optical sizes chosen automatically).

| Role | Size / weight | Use |
|---|---|---|
| Large title | 34 / 700, -0.02em | Screen titles |
| Title 2 | 22 / 700 | Section and rail headings |
| Headline | 17 / 600 | Row titles, sheet titles |
| Body | 17 / 400 | Default text |
| Subhead | 15 / 400–500 | Secondary text in rows and tiles |
| Footnote | 13 / 400 | Captions, footers |
| Eyebrow | 12–13 / 600, uppercase, +0.04em | Small labels above titles |
| Tab label | 10.5 / 600 | Tab bar |

The text-size setting scales everything through `--ts`.

## 4. Color

A curated dark palette, true black first (it saves OLED power and lets artwork glow).

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | #000 | #f2f2f7 | Page |
| `--surf` | #1c1c1e | #fff | Grouped cards |
| `--surf2` | #2c2c2e | #e5e5ea | Raised fills |
| `--fg` | #fff | #000 | Primary text (21:1) |
| `--l2` | #a6a6b0 | #5c5c63 | Secondary text (≥ 7.5:1 on surf) |
| `--sep` | rgba(84,84,88,.65) | rgba(60,60,67,.3) | 1 px hairlines (0.33 px on 3x screens) |
| `--acc` | computed | computed | Tint for buttons, sliders, selection |
| `--onacc` | black or white | black or white | Text on accent, whichever contrasts more |

**Accent.** The accent comes from either the fixed swatch or the playing cover (when "Accent from cover art" is on, the swatches are shown disabled). Either way the color is **clamped**: saturation is kept between 0.5 and 0.9, and lightness is moved until the accent reaches at least 4.5:1 against #2c2c2e (dark) or white (light). All accent surfaces read the single `--acc` variable.

**Custom photo backgrounds** apply only to Home and Now Playing. They always get an automatic scrim (at least 62% black, darker toward the bottom). Grouped cards stay at least 94% opaque, and secondary text brightens to #d9d9de over photos. The tab bar and mini player are 90% opaque. Contrast is verified by pixel sampling against a high-contrast checkerboard photo: at least 4.5:1 for every label on Home, Library, Settings and Now Playing.

## 5. Spacing, radii, elevation

* 8 pt grid: 4 / 8 / 12 / 16 / 20 / 24 / 32. Screen margins 20 pt. Rows 56–64 pt.
* Radii: xs 6, s 10, m 14, l 20, xl 28, capsule 999 (scaled by the Corner roundness setting). Controls are capsules or circles.
* Elevation: `--sh1` (cards, artwork) and `--sh2` (sheets, hero art). No stacked shadows.
* Materials: glass (blur 22 px) only for the tab bar, Search button and mini player. Content never sits on glass.
* Safe areas: every scroller is padded by tab bar + mini player + bottom safe area, and the header band respects the top safe area.

## 6. Motion

* Animate only `transform` and `opacity` (the tests check all keyframes) so the compositor holds 120 Hz on ProMotion.
* Durations: 120 ms press, 240 ms small transitions, 380 ms sheets, all with an ease-out curve `cubic-bezier(.2,.8,.2,1)`.
* Press feedback: scale 0.96.
* `prefers-reduced-motion` and the in-app Animations setting turn off ambient motion and switch sheet transitions to fades.
* Blur is pre-rendered into images, never computed live while scrolling.

## 7. Icons

One hand-drawn SVG set (`I6`, 24 px grid, 1.8 px round strokes; filled variants for play, pause, next, previous, filled heart and more). No emoji anywhere in the UI. Placeholder artwork uses a masked note glyph on a neutral gradient.

App icon: a white double note with soft sound bars on a green gradient (light #3be47f to deep #06582c), with a soft top-left highlight. Shipped sizes: 1024 master, 512, 192, 180 (apple-touch-icon) and a 512 maskable version with a 72% safe zone.

## 8. Component rules

* **Header**: eyebrow, large title, trailing circular actions (44 pt) and a bug button.
* **Rows**: 48 pt artwork, title, subtitle, and a trailing More button (44 pt). Hairline separators are inset to the text.
* **Rails**: 150 pt square tiles that scroll horizontally, with a "See all" link.
* **Segmented filters**: capsules that scroll horizontally. The selected one is solid.
* **Sheets**: rounded top, a title bar with Close or Done on the left, and a bug button on the right.
* **Settings rows**: 30 pt colored icon tile, label, value, chevron.
* **Empty states**: an icon in a circle, one sentence, and one primary action.
* **Buttons**: primary = accent capsule. Secondary = fill capsule. Destructive = red text.

## 9. Bug reports

Each report gets a short id (`T-XXXXXX`) and captures the context (screen, sheet, item metadata), a sanitized DOM snapshot plus layout boxes (screenshots are not reliable in iOS Safari), the viewport and safe areas, overlay and scroll state, audio and YouTube player state, the queue, the last 300 logs and errors with stacks, the last 100 taps, the last 50 network requests (host and path only), service worker and cache state, storage and IndexedDB counts, localStorage key sizes (never values), device info and frame timing. Keys are always redacted.

"Send to GitHub" opens a prefilled issue with a summary plus the full report as gzip+base64 when it fits (about 7.8 KB). Otherwise "Copy full report" gives a block to paste as a comment. No GitHub token ships in the app. `tools/read-bugs.sh` decodes the reports with `gh`.

## 10. Motion (grok7)

Every animation is a spring, expressed as a CSS `linear()` curve generated by simulating stiffness and damping (presets: snappy, smooth, sheet, bouncy, soft, press). Only `transform` and `opacity` are animated, through the Web Animations API, so the compositor does the work and frames can be scrubbed in tests.

- Mini player → Now Playing: the sheet slides up and the artwork flies from the mini player into place as a shared element. Close reverses it.
- Now Playing follows the finger: drag down to dismiss (rubber-banded, velocity-projected), drag the artwork sideways to skip.
- Song change: old artwork slides and shrinks out, new artwork springs in with a slight bounce, titles crossfade with parallax, the background crossfades (the living mesh swaps colors with a static-copy crossfade, never a per-frame gradient repaint).
- Pages push and pop with a parallax underlay and dim; edge swipe from the left goes back interactively.
- Tabs crossfade with staggered content and a sliding indicator; list rows FLIP when they move.
- Sheets have a grabber, a fit detent for short content, drag-to-dismiss, and a dimmed scrim.
- Large titles collapse into a frosted nav bar (blur + saturate) on scroll.
- Taps press down quickly and release on a spring. No tap highlight, text selection, rubber-band white flash, double-tap zoom or focus rings.
- Reduced motion (system setting or Settings › Animations off): opacity fades of 200 ms or less, nothing moves.

## grok8 (2026-12-10)
- Fit: #main is fixed to inset 0 (no 100dvh). iOS home-screen letterbox (web view 812 of 874pt) is detected (html.lbx): the bottom safe-area inset is not added twice and the strip below the view is painted like the tab-bar backing instead of black.
- Home: compact 4-up quick actions so the first card row clears the mini player; stray mini progress line removed.
- Background playback: plain <audio>; Web Audio only while EQ is on, and it hands back to direct playback if iOS suspends it. Next song starts from 'ended' on the same element. Full Media Session (artwork 96-3000, seekto, position state), audioSession 'playback'.
- Services: timeouts + one retry, offline status per service, trimmed keys, accurate Test key, Bandsintown/Songkick links (Bandsintown API needs a partner id), Settings > Check service connections.
- Art: iTunes 3000x3000 with 1200 fallback, DPR-sized rows/tiles, local covers kept full size, lazy offscreen covers, decode() before swap.


## grok10: release process (mandatory) and how bugs are prevented

**Every release goes through `tools/release.sh`. No exceptions, no "small fixes".** It runs every suite in WebKit *and* Chromium (layout and background audio, motion, sheets/gestures, the stuck-state sweep, the artist network corpus, the context menu, the identification pipeline, the regression corpus, the upgrade chain that keeps the library, and the raw-fetch lint) and refuses to stamp the commit if anything fails. `tools/release.sh --install-hook` installs a pre-push hook that refuses to push a commit that has no passing stamp. Order: commit, `tools/release.sh`, push, verify the live site.

### The classes of bug and the safeguard for each
1. **One verified-fetch layer** (`/*VF10-BEGIN … VF10-END*/` in index.html). Every external lookup (artist info, matching, lyrics, covers, tour dates, archive.org) goes through `vf` (a drop-in for fetch), `vj` (validated JSON) or `vjp` (validated JSONP). The layer gives each call: a timeout, one retry on a network error and backoff + Retry-After on 429/502/503/504, a per-host request queue (MusicBrainz: one request per second), a circuit breaker (a source that fails three times in a row is skipped for 3 minutes), a JSON shape check per host, and structured logging (`FL10`, included in every bug capture). `tests/lint10.mjs` fails if `fetch(`, XHR, a `<script>` loader, or an empty `catch` appears anywhere else.
2. **Entity verification.** Nothing is shown unless it was cross-checked. Artists: MusicBrainz id (same-named artists are told apart with the library's own songs and albums), Wikidata P434, or music-indicating text; bare-name Wikipedia pages and disambiguation pages are never used. Lyrics: title and artist fuzzy-match and length within 5 s (`lyOk10`). Covers: album must match, or the recording id. Rejected data is dropped. Fields carry `conf` and `how` (`R.ver10`, `R.wp.conf`, lyrics `conf`/`how`).
3. **No stuck states.** Every skeleton, spinner and "Searching…" line is watched (`wdScan10`): after 30 s it becomes a "Couldn't load this" card with Retry. The artist sheet has its own 18 s deadline and a "Not much is known" card. `tests/sweep10.mjs` hangs every external host, walks every tab, sheet and menu, and fails if anything is still loading.
4. **No silent failures.** Every caught error is logged with its function and line (`er10`, ring buffer `CAUGHT10`); unhandled errors and rejections go to the bug log; the sweep fails on any of them. When verification rejects data, a fallback card appears, a source is paused or something is stuck, the app files a local **[auto]** bug entry with the full capture (Settings › Advanced › bug reports), once a day per cause, at most four a session.
5. **Regression corpus** (`tests/regressions`). Every bug report becomes a case (T-SY43ST, T-8PQ5Y7, T-TE2R9E, T-SFS7G5, ambiguous names: Bush, Live, Grommet, Yes, Low, Cream, Muse, Train, Hole, Sublime, and messy filenames). Add the case in the same commit as the fix.
6. **Cache safety.** Cached lookups (`ar10:`, `ly:`, `cand9:`, `api9:`, `bg:`, `ln9:`) are stored as `{sv, vr, d}`: schema version `SV10` and the verification result. A different version, or an old unversioned entry, is dropped on read. Bump `SV10` whenever verification rules change.

### Context menus
Song, playlist and artist ⋯ menus are glass bubbles (`#cx10`): 264 pt wide, 16 pt radius, blur 30 + saturate 180, one dim/blur layer, spring pop from the tapped button (or lifted preview card on long-press), reversible spring on close, fade only with reduced motion. Bottom sheets are kept for big content: Lyrics, Fix info, Up Next, Edit info.
