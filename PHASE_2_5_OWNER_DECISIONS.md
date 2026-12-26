# Owner Decisions

December 25, 2026. These decisions are yours. **Nothing in the "Recommendation" lines has been approved or carried out.** Until you decide, everything stays as described under "Now".

## At a glance

| # | Decision | Needed before | Status |
|---|---|---|---|
| 1 | Watch Now links | Deployment (recommended) and Phase 3 | **Open** |
| 2 | Advertising | Phase 3 | **Open** |
| 3 | Nick Reiner list | Deployment (recommended) | **Open** |
| 4 | Contact form | Turning the form on | **Open** |
| 5 | Publishing lists and articles | Phase 3 | **Open** |
| 6 | Visitor consent | Deployment (recommended) | **Open** |
| 7 | Cloudflare proxy | Cloudflare rollout only | **Open** |

None of them stops a private Preview deployment. The live site already contains the Watch Now links, ads and Nick Reiner list, so deploying does not add them.

## 1. Watch Now links

**Now:** every movie page has a "Watch Now" button to `play.flixtor.plus`. TV pages have one for each episode. I cannot tell whether you hold the rights to these streams.

**Choose one:**
- **A.** You hold the rights: keep the buttons.
- **B.** Replace them with "Where to watch" links to legal services, using the data TMDB provides by country.
- **C.** Remove them and link nowhere.

**Recommendation: B**, unless you can show rights for every title. Unlicensed streams can lead to legal claims, removal from search results and loss of hosting. They would also carry over to the Cinejoy brand.

## 2. Advertising

**Now:**

| Format | Where | Behavior |
|---|---|---|
| Popunder | Every page | Can open a new window on a click from 10 seconds after arrival, then again after 1 minute |
| Banners, 300×250 | Homepage, movie, TV, list and article pages | Shown in the page |
| Content locker | Nowhere | Unused code holding an advertising account key and a link to another streaming site |

**Choose:** keep or remove each format.

**Recommendation:** remove the popunder and the content locker, and keep a few labelled banners. Replace the locker's account key either way, because it is in the project's history.

## 3. Nick Reiner list

**Update, December 25, 2026:** the text was rewritten and the unconfirmed entry removed, so one film is left. The page still mentions the criminal case in one short paragraph. The choice is now between keeping it (A) and unpublishing it (C).

**Before the update:** `/list/nick-reiner-movies-tv-shows` is published. It has two entries, and its text discusses a pending criminal case against a real person. TMDB does not confirm one entry, an appearance on *The Late Show with Stephen Colbert*.

**Choose one:**
- **A.** Keep it as it is.
- **B.** Correct it: remove the unconfirmed entry and have someone check every claim against reliable sources.
- **C.** Unpublish it.

**Recommendation: C**, at least until someone has checked the claims. The case is still open, so the text can become outdated or unfair quickly, and the page is only two entries long.

## 4. Contact form

**Now:** the form is finished but switched off, and tells visitors so. `flixtor.plus` has no mail records, so `contact@flixtor.plus` cannot be expected to receive mail.

**Please provide:**
- The address that should receive messages.
- Whether Resend may be used as the email service. If not, name another one.
- The sender address. Resend needs a domain you have verified with it, which means adding DNS records.

**Recommendation:** use Resend and an existing inbox you already read. Verify the sending domain only once: if the Cinejoy move is near, use `cinejoy.media` as the sender.

Put the Resend key directly into Vercel. Do not send it in a chat or an email.

## 5. Publishing lists and articles

**Now:** lists and articles are in two large code files, so only a developer can change them.

**Choose one:**

| | A. One file per item | B. Editor in the browser | C. Hosted content service |
|---|---|---|---|
| Adding content | Copy a template, fill in fields | Fill in a form | Fill in a form |
| Extra account or cost | None | Low | An account, possibly paid |
| Setup work | Medium | Medium to large | Large |
| Best for | Someone comfortable with files | You, without another service | Several writers |

**Recommendation: A first, then B if you want forms.** Both use the same files, so nothing is rewritten.

**Also tell me:** who will write, and how often?

## 6. Visitor consent

**Now:** Google Tag Manager and Google Analytics load for every visitor without asking, and ad scripts load with them. The privacy and cookie pages describe this but do not ask for consent.

**Choose:** show a consent choice to all visitors, only in countries that require it, or not at all.

**Recommendation:** ask a legal adviser which rules apply to your visitors, such as those in the EU and UK. If you want to proceed before that, a consent choice for everyone is the more careful option. Have the same person review the rewritten legal pages.

## 7. Cloudflare proxy

**Now:** Cloudflare answers DNS questions for `flixtor.plus`, but visitors go straight to Vercel.

**Choose:** turn the proxy on after deployment, or leave it off.

**Recommendation:** wait until the new version has been live and stable for about a week, then test on a separate address first. Because the site will move to `cinejoy.media`, it may be simpler to set Cloudflare up once, on the new domain.

You have approved Cloudflare as the CDN. This decision is only about **when** to switch it on, and on which domain.

## Other things I need from you

- **The Cinejoy logo file.** It is not in the project folder, and the exact lime green must come from it. Needed for Phase 3.
- **Your Vercel plan.** The free Hobby plan is for [personal or non-commercial use only](https://vercel.com/legal/terms). A site that earns from ads probably does not qualify. Check with Vercel if you are on Hobby.
- **What `cinejoy.pk` should do:** forward to `cinejoy.media`, or be its own site? Two sites with the same content compete in search results. Recommendation: forward it. Not needed until the domain move.

## How to answer

A short reply is enough, for example: "1B, 2 remove popunder and locker, 3C, 4 [address], Resend yes, 5A, 6 ask adviser, 7 later."
