# KoLab — campaigns run by creator clans (prototype v2)

A clickable prototype of **KoLab**: brands run KOL campaigns through small creator teams called
**clans**. A brand posts a private campaign, the **KoLab team matches a Clan Leader**, the leader
writes the creative direction, and creators join the clan by **request** or **invite**. Every
storyboard and every piece of content is reviewed twice — Clan Leader first, then the brand.

Built for demos and pitching: no backend, no real auth, no real payments.

## Running it

```bash
npm install
```

```bash
npm run dev
```

Then open <http://localhost:3000>.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS, mobile-first
- shadcn/ui-style primitives in `components/ui`, restyled to the palette
- Zustand persisted to `localStorage` (`lib/store.ts`), seeded on first load (`lib/seed.ts`)
- Recharts for the dashboard, lucide-react for icons
- Components stay simple so the screens could later move to React Native / Expo

## The four roles

| Role | Demo account | What they do |
| --- | --- | --- |
| **Brand** | Glow Beauty, Hana Skin, Lumi Cosmetics | Create a private campaign, confirm the matched leader, approve the direction, review 2, track results |
| **KoLab team** | KoLab team | Verify accounts, **match the Clan Leader**, **select clan members**, watch campaigns at risk, release payment |
| **Clan Leader** | any creator marked ★ | Write the direction, post the clan, invite with referral codes, review 1 |
| **Creator** | the other creators | Set preferences, request a slot or accept an invite, make a storyboard, then the content |

Clan Leader is a per-campaign role, never a permanent title. Profiles show past campaigns, tagged
"Clan Leader" where they led.

## Demo controls

The bar at the top of every screen: switch account, **skip ahead 24 hours** (drives the 48-hour
offer and confirmation windows, the 12-hour reminder and campaign end dates), and **reset demo
data**. A campaign in its tracking period also has a "skip to end date" button.

## The demo script

1. As **Glow Beauty**, create a private Awareness campaign: audience segments, tier and package,
   calendar dates and deadlines, the private brief and an attachment.
2. As two ★ creators, open **Lead**. You see a summary card only — no brand name, no brief. Pitch
   to lead.
3. As **KoLab team**, open Matching, compare the pitches by fit score, and send the offer. As that
   creator, see the 48-hour countdown in the Inbox, accept through the warning modal, then tick
   confidentiality to unlock the full brief.
4. As the leader, write the direction and submit it. As the brand, confirm the leader and approve
   the direction. As the leader, post the clan (one slot per creator, each with its own fee) and
   invite someone with a referral code: "2 of 3 codes left".
5. As another creator, set **Preferences**, open **Join**, see the clan ranked by fit score with
   "why this fits you", and request a slot.
6. As **KoLab team**, open the selection page: invites rank above requests, but KoLab decides.
   Select both. As each creator, confirm the place through the one-campaign warning and the
   no-competitor tick.
7. As a member, build a storyboard (3–8 scenes, hook, CTA, ad disclosure). The leader reviews it
   first, the brand second.
8. Upload the content. The brand can request fixes three times; the counter reads 3/3 and only
   Approve remains.
9. Add post links, start the tracking period, watch the dashboard, skip to the end date, rate the
   clan, and release the payment. The campaign lands on every profile.

## Rules the UI enforces

| Rule | Where |
| --- | --- |
| Verification before posting or applying | `/verify`, KoLab's `/admin/verification` |
| Briefs are private; the full brief needs the leader's confidentiality tick | `seesFullBrief` in `app/campaigns/[id]/page.tsx` |
| KoLab matches the leader; the brand confirms | `matchLeader`, `confirmLeader` |
| 48-hour offer, 12-hour reminder, auto-expire | `runTimers` in `lib/store.ts` |
| One active campaign per creator | `busyBlocker` blocks pitching, requests and invites, and hides them from search |
| Accepting withdraws the rest | `commitToCampaign` |
| No competing brand in the same category | checkbox on joining, stated in the warning modal |
| Each member sees only their own fee | `PaymentPanel` and `ClanPanel` |
| 3 referral codes per campaign, priority not commission | `codesLeft`, ranked first on the selection page |
| Two-level review, max 3 brand fixes on content | `reviewWork`, counter on the work card |
| No MLM | no recruitment rewards anywhere |

## Campaign types

| Type | Content step | Dashboard |
| --- | --- | --- |
| **Product feedback** | a feedback report: 1–5 rating, written review, before/after | reviews, average rating, comments, summaries |
| **Awareness** | video / final content | views, likes, shares and comments, new followers |
| **Sales** (mock) | video / final content | clicks, sales, revenue, conversion — invented figures, no commission logic |

## Layout

```
app/           landing, signup, verify, home (per role), campaigns, find-campaigns,
               find-clans, preferences, inbox, admin, profile, notifications, settings
components/    ui/ (primitives + logo), layout/, home/, campaign/
lib/           types, catalog, seed, store (all rules), fit, process, metrics, time
```

## Brand

The mark is two dots meeting an open chevron — two sides, shared ideas. `components/ui/logo.tsx`
draws it as inline SVG; on the espresso background it uses the dark lockup (warm white connector,
clear-sky dots). Brand colours live as `--logo-brown`, `--logo-sky` and `--logo-white` in
`app/globals.css`, beside the campaign palette.

## Not built, on purpose

Real auth, verification, social-media APIs or payments; real chat (comment threads only); a real
matching algorithm — the fit score is a weighted overlap in `lib/fit.ts`; sales commissions or
affiliate payouts; more than one active campaign per creator; any referral reward.
