<div align="center">

<img src="docs/logo.svg" alt="Relay" width="88" />

# Relay

**Describe a need. Relay introduces the neighbour who can actually help.**

[Open Relay →](https://relay-kappa-jet.vercel.app/)

</div>

---

## The problem

Different needs take different people. The one who can mend a torn sleeve, the one with a ladder, the one
who cooks for twenty — they are usually closer than you think.

But you do not know them, and they do not know you. So you go far: across the city, to a shop you found
online, to someone you have never met — for something the person two lanes over could have done this
evening.

That is the gap Relay closes.

## The short path

Say what you need the way you would say it out loud. Relay reads the words, finds the people near you who
fit, and tells you why each one fits — with a way to ask for a connection and start a conversation.

No account. No sign-up. Open the page and describe the need.

## What it does

- **Ask in a sentence.** “My shirt is torn near the sleeve.” “I want to host a block dinner.” “Laptop
  won’t charge before a call.” No categories to pick first.
- **The match explains itself.** Every person comes with a reason — what they do, what they have on
  hand, how far they are on foot. You are reading a person, not a score.
- **A crew, when one person is not enough.** Some jobs need two or three neighbours together, and Relay
  says what each of them would bring.
- **The board.** Local holds requests, offers, activities and collaborations from the people around you.
  Write a note and Relay picks which of the four it is.
- **Real places, from a real map.** Next to the neighbours, shops that actually exist near you, live
  from OpenStreetMap around the location you share.
- **Chats.** One thread per person, unread counts, search across your chats.
- **Yours to keep.** Your profile, connections, notes and messages stay in your browser. Reset puts
  everything back to the example data in one tap.

## How it works

1. **Describe the need** — ordinary language, no categories first.
2. **Review who fits** — a reason sits next to each person, and a crew when one will not do.
3. **Ask for a connection** — one request with a note about the job.
4. **Message and agree** — a thread opens when they accept.
5. **Meet, and leave a note** — the board keeps what you are offering next time.

## A look inside

<img src="screenshots/landing.png" alt="Relay landing page" width="100%" />

| Discover | Match |
| --- | --- |
| <img src="screenshots/discover.png" alt="Discover" width="100%" /> | <img src="screenshots/match.png" alt="Match" width="100%" /> |
| **Local** | **Chats** |
| <img src="screenshots/local.png" alt="Local" width="100%" /> | <img src="screenshots/thread.png" alt="Chats" width="100%" /> |

Every screen is in [`screenshots/`](screenshots/).

## The look

Cream paper, black ink, hard shadows and three-pixel borders. Yellow, cyan, violet and berry for the
things you tap. Big, tight, uppercase headlines with room around them — a design that reads at a glance
from a bus seat.

## Run it

```bash
cd apps/web
npm install
npm run dev        # http://localhost:8080
```

## Built for Cosmo Hacks 2026

Relay began as a neighbourhood-help prototype in November 2026. The app, the design system, the landing
and legal pages, the Local and account screens, the trailer and the written submission were built during
the hackathon window (19 December 2026 – 18 January 2027).

The neighbours, notes and conversations are example data, not real listings. The real places shown next
to a search come from OpenStreetMap, © OpenStreetMap contributors, used under the ODbL.

<div align="center">

[About](https://relay-kappa-jet.vercel.app/about) · [Contact](https://relay-kappa-jet.vercel.app/contact) · [Privacy](https://relay-kappa-jet.vercel.app/privacy) · [Terms](https://relay-kappa-jet.vercel.app/terms)

</div>
