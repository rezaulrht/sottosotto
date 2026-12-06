# Pages

Route names are a proposal. Copy for every section is in `CONTENT.md`; business details come from `data/site.json`.

| Page | Route | In nav |
|---|---|---|
| Home | `/` | Yes |
| Menu | `/menu` (`#menu`, `#dessert`, `#wine`) | Yes |
| Venue | `/venue` | Yes |
| Find Us | `/find-us` | Yes |
| Privacy | `/privacy` | Footer only |
| Booking | Modal, no route | "Book a Table" button |

## Global

| Element | Spec |
|---|---|
| Background | Concrete texture across the site: one optimised texture image plus faint grain. Not a heavy effect. |
| Header | Logo centred, nav left, "Book a Table" right. Transparent over the hero; turns solid and shrinks on scroll. |
| Mobile nav | Full-screen overlay menu. "Book a Table" stays visible. |
| Booking modal | Opens from every "Book a Table" button. |
| Section navigation (D86, D130) | Home, Venue, Menu and Find Us. Tablets and laptops: the section names at the right edge on a gold thread, the one in view large and gold on a gold bead, its neighbours a little larger; the Menu's groups fold into chapters (Food, Dessert & cheese, Wine, Bar), the one you are in open. A soft dark band keeps it readable over films; nothing on the page moves for it; a Menu price under it turns gold. Phones: a "Sections" button that opens the list (D112). Every index ends with "Info", the footer (D131). |
| Motion | Smooth scrolling, line-by-line text reveals, images that unmask on entry, gentle parallax. Slow and deliberate, never bouncy. |
| Reduced motion | `prefers-reduced-motion` respected everywhere. Every effect has a static fallback. |
| Footer | Short philosophy line, hours, address, phone, info@ email, privacy policy link, social links. No careers link. |
| Cookie banner | New banner. GA4 stays off until the visitor consents. |

## Home

| # | Section | Spec | Content source |
|---|---|---|---|
| 1 | Hero | Full-screen muted looping video, dark overlay (about 50–60% opacity), faint grain on top. Short headline with the name and "Italian Restaurant in Bath". Slowly rotating circular "Book a table" badge with the logo's grapes at its centre, opening the modal. Today's hours beside the Book button as a typographic block (D82). Poster image loads first and replaces the video on slow connections or reduced motion. | `site.json` name, tagline, hours. Video and poster: placeholder. |
| 2 | ~~Philosophy~~ | Removed from Home (D103). Its heading and first line open the Menu page (D101); paragraphs 2 and 3 are kept in `site.json` but not shown. | — |
| 3 | Venue teaser | Pinned section. Venue photos slide past step by step as you scroll, getting darker and warmer, like descending the stairs. Ends with a "Step inside" link to Venue. Phones (D68): heading and link first, then the photos as a sideways swipe row. | `venue.json` `descent` (client photos, D76) |
| 4 | Press | The client's newspaper film (D73): each of the 9 pages flies in, zooms, and an amber square rings its Sotto Sotto part under a big headline; "Read this page" opens the reader. One screen tall, on Asif's stone photo, darkened (V9, D127); reduced motion: still pages. | `press.json` (toConfirm), `site.json` `copy.press` |
| 4b | Menu | A strip of four course panels with photos, each opening its part of the Menu page; the open panel lists its first dishes and dish count; "See the full menu" (D74). Phones: a swipe row. | `menu.json`, `desserts.json`, image manifest |
| 5 | Wine list | A rack of upright wine labels on a shelf, by group, in front of the barrel-wall photo. Pointing at, tapping or arrowing to a label pulls it out; the card above shows name, producer, region, vintage and note. No prices; "See the full wine list" opens the wine tab (D77). | `wine.json`; photo `venue.json` `home.wine` |
| 6 | Booking band | Full-bleed photo of candlelit set tables; "Reserve your table", the note, the open days and the button in a double-ruled card. Runs straight into the footer (D76). | `copy.bookingNote`, `site.json` hours; photo `venue.json` `home.booking` |
| 7 | ~~Find us teaser~~ | Removed from Home (D68). Find Us stays in the main navigation and the footer. | — |
| 8 | Footer | Global footer. | `site.json` |

**Hours chip states** (computed from `site.json` in the Europe/London time zone):

| State | Example text |
|---|---|
| Open day | "Open today · 12–2 & 5–10" |
| Closed day | "Closed today, we reopen Tuesday" |
| Seasonal closure | Wording to be agreed (depends on `OPEN_QUESTIONS.md` Q14) |

**Featured dishes:** replaced by the menu at a glance (D68); no dish choice is needed from the client.

**Unplaced copy.** The current home page quote ("Situated just a few steps away from the Roman Baths…") has no slot in this spec. Proposal: a sub-line under the hero headline or the lead-in to the Find us teaser.

## Venue

The page reads like a slow walk through the space.

| # | Section | Spec |
|---|---|---|
| 1 | Opening | Full-screen photo (the vault through the lattice screens), slow zoom on scroll. |
| 2 | Street level | "On North Parade" and the line "Sotto Sotto is under North Parade, in a historic cellar beneath the road." (Antonio, D124), with the street fact as a pull quote (needs verification before launch, Q33). Asif's street photo sits wide beside them; until it arrives a marked "Photo to come" placeholder keeps its place (D125). No Wikimedia photos (D124). |
| 3 | The stairs | "Leave the street, take the stairs, and step inside." The stage is held while scrolling: step edges rise past, the stone takes over and the line arrives a step at a time, while the entrance (the client's photo of the sign) rises from below beside it, a plain rectangle, fully in view as "and step inside." lands (D96, D124). Asif's road photo closes overhead here (a marked placeholder until it arrives, D125). **Phones (D125):** the picture first, then the words: the road lifts away, the entrance opens from a lit doorway to the whole screen and comes closer, then dims, and the line lands on it at the foot of the screen. CSS only; static where unsupported or with reduced motion (phones: the entrance above the line) (D77). |
| 4 | Our Restaurant | Every venue photo in one reel, no room names, no captions, plain rectangles (D124): dining room and vault, the bar, the cocktails right after it, the cellar, the stonework. Arrows, counter and a filling hairline on laptops; swipe on phones. Each photo stays 5 s, then it moves on, even under a resting pointer (D125); it waits while the visitor moves it themselves (swipe, arrows, keyboard), off screen and in a background tab; a pause button; no auto-advance under reduced motion. "Our story" is gone (client: its facts were wrong). |
| 5 | Booking prompt | "See it for yourself" + Book a Table, still on the stone. |

- Content: `data/venue.json`. Copy and its status: `CONTENT.md` section 4.
- Venue photos: the client's own (2026-11-19, D76).
- No accessibility details or private hire section (D12).
- The current site's venue text is mostly award claims and old press quotes. It is not carried over as is; see `CONTENT.md` section 4 and Q16.

## Menu

| Behaviour | Spec |
|---|---|
| Page tone | Dimmed, not black: about 25–35% brightness, so everything stays readable. |
| Opening (D105) | Centred like a printed menu's cover: eyebrow "Our Food Is Our Culture", a large "Menu", the client's simplicity line between gold hairlines drawing out from a ✦. Behind it the four specials (D127), one after another, 6 s each with a crossfade and a slow camera move, darker in the middle, stronger at the sides; no pause button. The candle starts here. Static with reduced motion (the first special). |
| Text first (D100) | The menu reads like the printed one: same order and words, name and price on one line, the description under it. No photo grid. |
| Laptop layout (D102, D103) | Each course, and every wine and bar list, in two columns, row by row in menu order; price labels over each column. Descriptions run the full width of their column. Dishes surface as they reach the screen. |
| Candle cursor (desktop) | The pointer becomes a small candle flame with a warm glow. Hovering a dish plays a small spark animation, the dish brightens to full, and a card (photo, course, name, price, description, picked allergen lines) appears over the other column, level with it; it glides to the next dish and fades when the pointer leaves the dishes. No click. Hint: "Move the candle over a dish to see it." |
| Touch devices (D101) | The one dish nearest the middle of the screen lights up as you scroll. Each dish with a photo has a "See the dish" button (thumbnail and words) that opens a viewer: a sheet from the bottom on phones, a card on tablets, with the photo, course, name, price, description and picked allergen lines; swipe or arrows for the next dish, swipe down, × or a tap outside to close. |
| Keyboard | Dishes light up on focus. |
| Reduced motion | Dishes at full brightness, no flicker; with a mouse, a dish shows its photo on hover, without movement. |
| Sections | Three, with a sticky tab bar: Menu · Dessert · Wine. Tabs scroll to sections and update the URL (e.g. `/menu#dessert`) so links can be shared. |
| Wine tab label | Read from `wine.json` `tab.label` (currently "Wine"). Renaming it to "Drinks" changes only that label; the id and the `#wine` hash stay the same (D19). |

| Section | Layout | Data |
|---|---|---|
| Menu | Each item: Italian name, English description, price, markers (v) vegetarian and (n) contains nuts; its photo shows under the candle. Grouped by the menu's own sections: Per cominciare, I farinacei, Le specialità, I contorni. Side dishes are text-only for now. | `menu.json` |
| Dessert | Same item layout. Groups: Peccati di gola, Formaggi. | `desserts.json` |
| Wine: wine list | Text only, typographic. Grouped by type (White & Rosé, Red, Prosecco & Champagne). Producer, region, vintage where given, tasting note, glass and bottle prices in aligned columns; the glass column is left empty where there is no glass price (D123). On laptops White & Rosé and Red run down the left column, then the right, in the paper list's order (D123). Rows light up under the candle too. Optional filter by type. | `wine.json` `groups` |
| Wine: bar menu | Follows the wine list on the same tab, same typographic treatment, text only. Sections in order: Martinis, Longs, Shorts, Sparkling cocktails, Beer & cider, Mineral water & juices, Spirits, Coffee & tea, Special coffees, Liqueurs. Prosecco & Champagne is not repeated. | `wine.json` `drinks` |

**Bar menu layout**

| Section shape | Display |
|---|---|
| `uniformPrice` (cocktails, special coffees) | Price once in the section heading ("all £12.50"); each row shows name and ingredients |
| `price` per item (beer, water, coffee) | Name, details (size, ABV), price in the right column |
| `priceColumns` (spirits, liqueurs) | Two aligned price columns, 25 ml and 50 ml. Spirits are sub-grouped (Gin, Vodka, Rum…) with ABV after the name |
| Section `note` | Small line under the section ("Vodka and Gin Martini are available.", "More cocktails are available upon request.", "Choice of standard mixer add 50p") |

If the optional type filter is built, it covers the bar sections too (e.g. Wine · Cocktails · Beer & soft drinks · Spirits & liqueurs · Coffee). Grouping is a proposal.

**Allergens (D20, D21, D100)**

| Rule | Spec |
|---|---|
| Categories | Read from `allergens.json`. Use the client's 14 categories exactly, in their order. Never add, rename or infer. |
| Picker | Under the general note at the top of Menu: "Allergens", one line on how it works, and a button per category. Pick one or several; "Clear" resets. Nothing picked by default. The choice is kept for the visit (sessionStorage). Dessert and Wine repeat it ("Marked in red: Nuts · Change"). |
| Red lines | With nothing picked, no allergen text shows on any item. For each picked allergen an item contains, a red line under its description: "Contains Nuts · can be made without" (client's x\*) or "Contains Garlic/Onion · cannot be made without" (client's x). Words, not colour alone. Nothing is hidden or filtered. |
| `allergens: []` from the client | No line (the item has none of the client's allergens). |
| No data (`allergens: null`) | Food (the cheese board): "No allergen information for this item. Please ask staff." while anything is picked. Never "none" or "allergen-free". |
| Wine tab | Wines and most bar drinks have no data: one line at the top of the tab while anything is picked, "Our wine list and most bar drinks carry no allergen information. Please ask staff." Drinks on the client's bar form get red lines like food. |
| Variants | Gelato / Sorbetto: the line names the variant, "Gelato: contains Lactose · cannot be made without". |
| Estimated (`allergenSource: "estimated"`) | Bellini, Hugo Spritz, Aperol Spritz: treated as no data, never shown (Q29). |
| General note | "Guests are asked to tell staff about any allergies or intolerances in advance." Shown once at the top of the Menu, Dessert and Wine sections. Exact wording pending (Q12). |
| Touch and keyboard | Real buttons (`aria-pressed`), 40 px tall, a tick on picked ones; a status line says how many items are marked. |

- Legend for (v) and (n) is shown once per section.
- Wine notes (glass sizes, VAT) are shown with the wine list.

## Find Us

| # | Section | Spec | Data |
|---|---|---|---|
| 0–1 | Landing stage | One full-screen stage (D75): the client's drone clip (D71) with "Find Us" and a pause button; scrolling through it, the clip zooms, softens and dissolves into the self-hosted dark map (D42), which settles on North Parade with the pin; then a card with the address and "Get directions". No JS or reduced motion: one screen with the map and the card at once. | `site.json` `media.findUsVideo`, geo (MOCK), address (MOCK) |
| 2 | Contact | Address, phone and info@ email in large type. | `site.json` address (MOCK), contact |
| 3 | Parking | A ruled list: measured walking time first, then name, address, note, and Asif's photo of the place (D127). A place with no address (Bath Cricket Club) shows name, walk and photo. Photos wipe in as they are reached. | `site.json` parking |
| 4 | Getting here | The walks on the map (D81): a cropped dark map with three amber routes (station, bus station, Abbey → Sotto Sotto) that draw on first sight; beside it (below on phones) the three ways, each with its measured minutes and one line of directions; pointing at or tapping a way lights its route. | `site.json` gettingHere, `src/content/routes.json` |
| 5 | Careers | Current site's careers text, "Send your CV" button using careers@. | `CONTENT.md` section 6 |

## Booking (D59)

| | Spec |
|---|---|
| Where | Dialog opened by every "Book a Table" button; the same flow on `/book/` (direct links, no JS) |
| Desktop | Centred panel over a blurred, dimmed page |
| Phone | Full-screen sheet sliding up |
| Steps | Date (Monday-first calendar; Sundays, Mondays, closures and past days greyed out) → guests (1–5; "call us" for more) → available times by session → name, phone, email, optional notes (with the allergy note) → confirmation |
| Now | Preview only: availability is made up, nothing is booked, and a notice says so (Q8) |
| Unknown | Slot rules, deposits or card capture, amend and cancel (Q50); the backend (Q8) |

## Privacy

Plain, readable legal page with the existing policy text, unchanged (D25; `CONTENT.md` section 7). No effects. Linked from the footer and the cookie banner.
