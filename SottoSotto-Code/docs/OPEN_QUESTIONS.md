# Open questions

Nothing here may be guessed. When a question is answered, update the data or docs, record it in `DECISIONS.md` if it is a decision, and remove the row. Numbers are stable; gaps are questions already answered.

**Blocks launch** = cannot go live without it. **Blocks build** = that part cannot be finished without it.

Last updated 2026-11-14 (Update 1). Answered and removed: Q35 (an item with none of the client's allergens simply gets no red line, D100), Q8, Q50 and Q51 (booking: Book a Table opens the restaurant's Hospres page, D84), Q6 (venue photos: the client sent 32 new photos on 2026-11-19, D76), Q19 (signature dishes: Home shows the menu's courses instead, D68), Q25 (Hospres in a sheet: no longer needed, D59), Q2 (parking list: replaced by Q30), Q17 (privacy policy: used as is, D25), Q20 (architecture approved), Q26 (placeholder video, D50), Q43 (static map, D42), Q44 (Next.js, D30), Q46 (tools approved), Q49 (branching, D49).

## Client: facts

| # | Question | Why it matters | Blocks |
|---|---|---|---|
| Q1 | Are the phone number (01225 330236) and the info@ and careers@ emails current? They are placeholders from the current site. (Address is 12a North Parade, Bath BA2 4AL on the client's instruction, D95; map pin from D81.) | Footer, Find Us, map, careers, search listings | Launch |
| Q13 | Are 14:00 and 22:00 last orders or closing times? The old meta text said "last orders 2pm and 10pm" with closing at 2.30 and 10.30. | Wording of hours and the "Open today" chip | Launch |
| Q14 | Holiday closures. The Christmas Day and 1–14 January closures are mock placeholders from the old footer. What are the real ones (bank holidays too)? | Hours chip must not say "Open today" on a closed day | Launch |
| Q10 | Which social accounts are current? Facebook and X (formerly Twitter, D117) links are mock (from the old site, not checked). Is there an Instagram account to link (link only, no feed)? | Footer links | Launch |
| Q12 | Exact wording of the allergy note and the sourcing note on the printed menu. We hold paraphrases only. | Menu, Dessert and Wine sections | Launch |
| Q15 | What is the 125 ml price for still wines by the glass? The list says 125 ml is available but gives no price. | Wine list | No (can show the note only) |
| Q27 | Are the dessert and cheese prices still right? They come from the old website PDF; they are not on the November 2026 menu. | Prices shown on the Dessert section | Launch |
| Q30 | The address of the Bath Cricket Club Public Car Park. (Walking times are now measured and the "Getting here" lines written by us from OpenStreetMap routing, D80.) | Find Us parking | Launch |
| Q34 | Our story is now written from the press pages the client sent (D97): opened at the end of 2011 by Antonio Abategiovanni, chef Giuseppe D'Elisa and Carlo Battaglia, after almost two years of planning; the name means 'underground'; Antonio's quote to The Bath Chronicle. Is all of it still right today, and can the three be named? | Venue page "Our story" | Launch |

## Client: menu and allergens

| # | Question | Why it matters | Blocks |
|---|---|---|---|
| Q28 | Allergens for Formaggi con marmellata di cipolle (cheese board). It is not on the April 2026 allergy form, so it shows no allergens. | A cheese board with no labels can be read as "nothing to declare" | Launch |
| Q29 | Please confirm or correct our estimated allergens for the three sparkling cocktails, which are not on the bar form: Bellini none · Hugo Spritz Citrus (can be made without) · Aperol Spritz Citrus. Team proposal: do not show these until confirmed. | These are our guesses, not the client's data | Launch |
| Q36 | Please confirm our spelling corrections to the bar menu: Carla Blanca → Carta Blanca, Capirinha → Caipirinha, greenage → greengage, crips → crisp, standard mix → standard mixer. | Published names | No |
| Q38 | The allergen list differs from the UK's 14 regulated allergens: it has no Sulphites (present in wine and Prosecco), Lupin or Peanuts, uses "Nuts" for all nuts, and "Lactose" rather than "Milk". D20 stands; we ask the client to confirm they are happy with that wording on the public site, ideally with their food-safety adviser. | Guests with a milk-protein, peanut or sulphite allergy may read the labels as complete | Launch |
| Q39 | A few allergy-form entries to double-check: Linguine con gamberi lists Crustaceans as "can be made without" in a prawn dish; Risotto con zucchine e salmone lists Crustaceans and Molluscs (not in the description). Is there a "may contain" / cross-contamination note to add? | Accuracy of safety information | Launch |
| Q40 | Bar menu gaps: price of the Vodka and Gin Martini; which juices are offered; ABV of Jack Daniel's (not given). Spellings kept as supplied: "Kahlua" (cocktails) and "Kahlúa" (liqueurs), "Jose Cuervo" and "José Cuervo", "Ciroc". Should these be made consistent? | Bar menu completeness | No |
| Q58 | Wording of the new allergen picker on the Menu page (D100): "Tap any that affect you. Every dish that contains them is marked in red, and the menu stays complete.", the red lines "Contains Nuts · can be made without" / "… · cannot be made without", "No allergen information for this item. Please ask staff." and, on the Wine tab, "Our wine list and most bar drinks carry no allergen information. Please ask staff." Please approve or edit. | Safety wording on the public site | Launch |
| Q32 | Should the Wine tab be renamed "Drinks" now that it holds the bar menu? Client's choice, later. Only the label changes. | Menu tab bar | No |

## Client: content and assets

| # | Question | Why it matters | Blocks |
|---|---|---|---|
| Q3 | Photos for the 4 side dishes. | Sides are text-only until then | No |
| Q4 | Check the 9 "likely" photo matches by eye (list in `ASSETS.md`). | A wrong photo next to a dish misleads guests | Launch |
| Q5 | Are the 35 dish images real photographs of Sotto Sotto's dishes? Are larger originals available (they are about 1535 px wide; the spec asks for 3000 px)? | Image quality on large screens; images must show the dishes actually served | Launch |
| Q7 | The optional second video for the booking band (the hero now uses the client's film, D85). | Booking band | No |
| Q56 | The hero film opens on two guests reading the menu board (from behind). Have they agreed to appear on the website? | Home hero, first 1.5 s of the loop (D85) | Launch |
| Q9 | Logo in vector format (SVG, AI or EPS). The site now uses the logo from the current website (300 × 115 PNG, D80); a vector original would keep it sharp at any size. | Header and footer use the small PNG | Build |
| Q31 | Brand colours and fonts, if the client has any. The `DESIGN_SYSTEM.md` palette and type are placeholders. | Visual design | Build |
| Q16 | Venue copy: may we use the TripAdvisor Certificate of Excellence sentence and the two press quotes (The Times 2012, The Sun 2013)? The TripAdvisor claim is undated, and the Sun quote names dishes no longer on the menu. | Extra venue copy beyond the North Parade text | No |
| Q33 | Verify the North Parade text against a reliable source (e.g. Historic England) before launch: "designed by John Wood the Elder in 1741", "honey-coloured Bath stone", "views over the River Avon and Parade Gardens". It came from a Google summary. | Published historical claims | Launch |
| Q37 | Please send the original files (menus, allergy forms, bar menu) so they can be kept with the project. We hold only transcriptions. | Lets us recheck prices and allergens against the source | No |
| Q18 | The careers text asks applicants to send a photograph. Does the client want to keep that request? | Client's call; worth a check with their HR or legal adviser | No |

## Client: access

| # | Question | Why it matters | Blocks |
|---|---|---|---|
| Q52 | Cookie banner wording (new, in `site.json` `copy.cookieBanner`, flagged to confirm): heading "Cookies", the sentence explaining Google Analytics, and the labels "Accept analytics", "Reject" and "Cookie settings". Please approve or edit. | The banner is shown to every new visitor | Launch |
| Q53 | Four of the press pages you sent show awards (FOUR Bath, twice: "Best Italian, Winner", Great Food Awards 2012; InBath, twice: Best Italian Restaurant at the Bath Good Food Awards; Bath Life calls you "award-winning"). Earlier you told us those awards were not genuine. Please confirm in writing that we may show these pages. | Home press section | Launch |
| Q54 | The press pages look digitally restored, and the FOUR Bath page's small text is garbled. Can you send the original scans or photos of the cuttings? | Home press section | Launch |
| Q55 | Dates and publication names missing on four press pages: the Bath Life review (pages 38–39), both InBath pages (May/June, Issue 12: which year?), Beautiful Bath, the restaurant guide listing (which publication?), the Crumbs review, FOUR Bath's "Food glorious food" article (2012?) and the DK Eyewitness Great Britain guide (which edition?). | Home press section | No |
| Q57 | Above the press film we now name the national papers that featured you: "The Daily Telegraph · The Week · The Sun on Sunday" (D93). Are you happy for these names to be shown together like this? | Home press section | Launch |
| Q11 | Access to the GA4 property `G-2TMCMCTHRD` (who owns it, admin access for us) and to Google Business Profile. | Analytics, consistent address and hours on Google | Launch |
| Q41 | Hosting account: who owns and pays for it (client or agency)? Recommendation is Cloudflare Pages (free tier allows commercial use). | Deploys, staging, ownership at hand-over | Build (staging, M9) |
| Q42 | Domain: who is the registrar, who controls DNS, and which provider runs the info@ and careers@ mailboxes? We need the full current DNS record list (MX, SPF, DKIM, DMARC) before any change. Also: `www.sottosotto.co.uk` or the bare domain as the main address? | Launch without breaking email | Launch |
| Q45 | Who reviews staging? Email addresses for the access-protected preview. | Client review (M9) | No |
| Q48 | Are there other old URLs we must keep working, e.g. menu PDF links posted on Google, TripAdvisor or social pages? | Redirect list (M8) | Launch |

## Team

| # | Question | Why it matters | Blocks |
|---|---|---|---|
| Q47 | Where are the original photos and videos kept and backed up, since they stay out of git (D36)? | Originals must not exist only on one laptop | No |
| Q21 | Page titles and meta descriptions for each page. The old ones contradict the agreed hours and carry award claims. | Search results and link previews | Launch |
| Q22 | Consent scope. Should a Google Map (if added later) wait for consent or a click (a third-party embed that can set cookies)? The privacy policy text is used as is (D25) and does not mention analytics or how booking details are handled (Q8). | Cookie banner design | Build |
| Q23 | Design system sign-off (`DESIGN_SYSTEM.md` is a proposal), including whether to keep Spectral SC. | Visual build | Build |
| Q24 | Menu dimming and contrast. Dimming text to 25–35% fails WCAG AA. Is the proposed fix accepted (dim photos only; unlit text uses a dimmer colour that still passes)? Allergen labels follow the same rule. | Menu page | Build |
