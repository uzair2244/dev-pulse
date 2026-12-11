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
