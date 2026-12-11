# Dev Pulse redesign plan

Subject: a morning market wire for one frontend engineer, Uzair, in Lahore.
The vernacular is the financial wire and the broadsheet masthead, not a
SaaS dashboard and not a dark glass app shell.

## Colour

Paper white #FFFFFF is the only background. Ink navy #10233F is the text
and the rail. Signal blue #1B4FE0 is the one main accent, used for links,
the active section, and the refresh action. Pulse red #D92B1C marks down
moves and urgent flags only. Market green #0E7A4D marks up moves only.
Bitcoin orange #F7931A appears only inside the Bitcoin panel. Secondary
slate #5A6472 is secondary text. Hairlines use a light neutral rule.
No gradients anywhere.

## Type

Fraunces for the nameplate, the lead headline, and section headings.
Inter for body and UI. Both load with next/font/google, so the build
stays self contained. The Bitcoin price is set in huge tabular Inter
figures. Type scale: nameplate 34, lead headline 34 to 44, section
headings 20, item headlines 17, body 15, secondary 13.

## Layout

Desktop, from the md breakpoint up: a masthead with the Dev Pulse
nameplate in Fraunces, the date, and a thin ticker strip carrying the
Bitcoin price, its change, the story count, and the source. Below it an
asymmetric grid. A narrow left rail holds the Bitcoin market panel and
the section index. The main area leads with the top AI item as one
large Fraunces headline with its summary, then the remaining sections
in a two column editorial flow separated by hairline rules and generous
whitespace, not cards. Each section has a plain sentence case heading
and its items read like wire stories with source names.

Mobile, below md: single column, compact sticky header, flat bottom
tab bar with Home, AI, Bitcoin, Freelance, Stack, large touch targets,
flat white surfaces, no glass. Same content, a different layout.

## Principles

Spend the boldness in one place only: the lead headline plus the
Bitcoin price in huge tabular type. Everything else stays quiet and
disciplined. Motion only answers a user action, such as switching a
tab or expanding an item. No load entrances. Respect reduced motion
and keep visible keyboard focus. No dash character in user visible
app text.

## Review against the brief

The first instinct was a broadsheet with hairlines and dense columns.
The skill flags the broadsheet as a generated page cluster, but the
brief explicitly asks for hairline rules and an editorial flow, so the
brief wins. The plan stays distinct by keeping columns to two, keeping
whitespace generous, adding the Fraunces nameplate, the ticker strip,
the asymmetric rail, and signal blue used sparingly.

The first instinct was a warm cream paper background. The skill flags
warm cream with a terracotta accent as a generated cluster, and the
brief pins paper white, so the plan uses pure white and no cream.

The first instinct was a big Bitcoin number with a small label. The
skill calls that the default treatment, but the brief explicitly asks
for big tabular figures for the price, so the plan does it as a full
market panel with price, change, and summary, not as a hero stat card.

Numbered markers, all caps eyebrow labels, middle dot meta strings,
and arrows on links were all cut in review. Sections use plain
sentence case headings and a plain index list with story counts.

## Dark theme, added 2026-12-12

The dark theme keeps the same morning wire identity, on deep ink
navy instead of paper white. It is not the old near black glass look:
no gradients, no glass, no aurora. Light, Dark, and Auto choices,
stored under dev-pulse-theme in localStorage, default Auto, which
follows the system setting. A small inline script in layout.tsx reads
the stored choice before paint so the page never flashes the wrong
theme, and a segmented Light, Dark, Auto switcher sits in the desktop
masthead and the compact mobile header.

Dark tokens: background deep ink navy #0B1A2E, surface #10233F,
paper text #F2EFE7, signal blue lightened to #6B8FF2 for contrast,
pulse red #FF6B5E for down moves, market green #3DBB7F for up moves,
Bitcoin orange #F7931A only inside the Bitcoin panel, secondary
text #A8B2C0, hairline rules #22354A. Light tokens are unchanged.

Implementation: every component uses the semantic colour tokens, so
the dark theme is a single .dark override of those token values in
globals.css. No dark: classes are needed. Keyboard focus stays
visible and reduced motion is respected in both themes.

## Favicon, added 2026-12-12

src/app/favicon.ico is binary and cannot travel with the snapshot
push, so it never reached the live site. The mark now lives in
src/app/icon.svg, a text file: a solid ink navy square, white DP in
Fraunces style serif type, and a signal blue pulse line underneath.
Checked at 16 and 32 pixels: the pulse line stays clear at 16, the
letters read at 32. Next.js serves app/icon.svg automatically.

## Mobile header fix, added 2026-12-12

Uzair sent a phone screenshot: the mobile header squeezed the
nameplate, two long date lines, the Archive link, the full three
segment theme switcher, and the refresh button into one row, and the
last category chips were cut off at the right edge. The desktop
masthead was left exactly as it was.

The mobile header is now two rows and nothing wraps. Row 1 is the
Dev Pulse nameplate plus two 44px icon buttons: a theme button and
refresh. The theme button cycles Light, then Dark, then Auto, showing
a Sun, Moon, or Monitor icon for the current choice, and its label
names the current theme and the next one. It shares the same
localStorage key and the same logic as the desktop segmented
switcher, and a window event keeps every mounted control in sync.
Row 2 is one short meta line: short date, for example Sat, 12 Dec
2026, then the next briefing, for example Next Sun 13 Dec, 07:00,
and the Archive link. Widths were checked against the real Inter
font files: the row measures about 291px on a 360px screen, 328px
available, and the longest date variants still fit. The next
briefing span truncates as a safety valve on screens under about
320px.

The category chip row now runs edge to edge with padding inside the
scroll area, scroll snap on the chips, a hidden scrollbar, and a
trailing spacer element so the last chip scrolls fully into view
with room to spare in every browser. The active chip scrolls into
view when the tab changes, scrolling the row only, never the page,
and instantly under reduced motion.

The html background already follows the paper token in both themes,
verified in the built CSS, so no change was needed there.
