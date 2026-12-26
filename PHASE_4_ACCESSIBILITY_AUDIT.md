# Phase 4 Accessibility Audit

December 25, 2026. Audit only: no source file was changed.

## 1. Summary

The basis is good: standard tools find very little, everything works by keyboard, and focus is visible. **But this audit found a serious layout fault on phones that Phase 3 missed (A-1).** Text on bright pictures is also hard to read on phones.

## 2. How it was checked

| Check | Pages |
|---|---|
| axe 4 (WCAG 2.2 A and AA, plus best practice) | 7 pages at computer size, 4 at phone size, and 4 open dialogs: menu, search, trailer, reviews |
| Lighthouse accessibility | 5 pages at phone size and 2 at computer size: 100 each |
| Page width with real phone settings | 14 pages at 390 px, 40 random title pages at 390 px, 8 pages at 320 px |
| Contrast of text on pictures | 8 pages at computer size, 10 at phone size, comparing each text with the brightest 2% behind it |
| Keyboard | Up to 45 steps on 7 pages: is focus visible, and is it covered by the header or bottom bar? |

**Not tested:** screen readers, Safari, Firefox, real phones, voice control. No tool finds everything, so this is not a certificate of conformity.

## 3. Findings

### A-1. Movie and TV pages are too wide on phones
- **Affected:** the list of videos in `components/title/TitlePage.tsx` (line 211). 14 of 20 random movies and 5 of 20 random TV shows.
- **Evidence:** Inception is 703 px wide on a 390 px screen; the widest page found is 833 px. A long video name does not wrap, so it stretches the page. The bottom menu then lies outside the screen: a tap on "Menu" failed every time.
- **Why Phase 3 missed it:** the check compared the page with the browser's own width, which the fault had stretched as well. Phase 3 reported "Pass"; that was wrong.
- **Impact:** visitors must scroll sideways, and the phone menu can be out of reach. This also affects Google, which judges the phone version of a page.
- **Solution:** let the column shrink (one CSS class). Tried in the browser only: all 40 sampled pages then fit.
- **Priority: Critical. Risk: Low. Approval: Batch**

### A-2. Text on bright pictures is hard to read
- **Affected:** page headers of movies and lists, homepage headline, collection cards, genre tiles.
- **Evidence:** normal text needs a contrast of 4.5 to 1.

| Text | Size | Measured |
|---|---|---|
| Breadcrumbs on *Frozen* | Phone | 1.7 |
| Breadcrumbs on the Sydney Sweeney list | Phone | 2.5 |
| "21 titles" on a collection card | Phone | 2.7 |
| Category label on a homepage collection card | Computer | 2.8 |
| Homepage headline | Phone | 3.0 |

- **Impact:** hard to read outdoors or with weaker eyesight. It depends on the picture, so it changes with the titles shown.
- **Solution:** darken the top of header pictures and the lower part of cards a little. The look stays the same.
- **Priority: High. Risk: Low. Approval: Batch**

### A-3. Video buttons have a different name than their text
- **Affected:** `components/title/TrailerButton.tsx`, all title pages with videos.
- **Evidence:** axe, "serious": the button shows the video name and type, but is announced as "Play: name".
- **Impact:** voice control users may not reach the button by saying what they see.
- **Solution:** remove the separate name, and add "Play" as hidden text.
- **Priority: Medium. Risk: Low. Approval: Batch**

### A-4. The reviews window may not scroll by keyboard
- **Affected:** `components/title/Reviews.tsx`.
- **Evidence:** axe, "serious": the scrolling area cannot receive focus when all reviews are already loaded.
- **Impact:** some keyboard users cannot read long reviews.
- **Solution:** make the area focusable, with a name.
- **Priority: Medium. Risk: Low. Approval: Batch**

### A-5. Two pages are slightly too wide on very small screens
- **Affected:** TV pages (332 px) and person pages (342 px) on a 320 px screen.
- **Evidence:** one example of each. This width also stands for 400% zoom on a computer.
- **Impact:** slight sideways scrolling.
- **Solution:** let the affected element wrap; find it during the fix.
- **Priority: Medium. Risk: Low. Approval: Batch**

### A-6. One article picture is missing
- **Affected:** Matt Damon's portrait in `content/articles/the-odyssey-2026-imax-epic.ts` (line 46).
- **Evidence:** the text asks for `Matt-Damon.webp`, but the file is `matt-damon.webp`. Windows ignores the difference; the live site returns 404.
- **Impact:** a broken picture for visitors.
- **Solution:** correct the name, and let `pnpm check:content` compare capital letters.
- **Priority: High. Risk: Low. Approval: Batch**

### A-7. The bottom bar can cover footer links
- **Affected:** footer on phones, seen on `/match`.
- **Evidence:** 2 of 31 keyboard steps ended behind the bar.
- **Impact:** small; it affects keyboard use on small screens.
- **Solution:** add scroll space at the bottom.
- **Priority: Low. Risk: Low. Approval: Batch**

### A-8. Heading levels are skipped in two articles
- **Affected:** *Euphoria* and *Disclosure Day* (H2 to H4).
- **Evidence:** HTML of all 514 pages; no other page has this.
- **Impact:** the structure is harder to follow with a screen reader.
- **Solution:** change these H4 tags to H3. The words stay the same.
- **Priority: Low. Risk: Low. Approval: Batch**

## 4. In order

- Labels on all fields and buttons, one main area, a skip link, and picture descriptions on 814 crawled pages.
- Dialogs keep the focus inside, close with Escape and return the focus.
- Focus is visible on every tested step. The two fields that Phase 3 was unsure about are fine.
- "Reduce motion" is respected, and zooming is allowed.
- The menu, search and trailer windows show no new axe problems.
