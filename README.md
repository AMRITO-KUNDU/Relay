# Relay

**Describe a need. Relay introduces the neighbour who can actually help.**

A neighbourhood demo — ask in a sentence (“my shirt is torn near the sleeve”), see the people nearby
ranked by skill, what they have, and walking time, then request a connection and message. Everything
runs in the browser: seeded data, no backend, no accounts.

```bash
cd apps/web
npm install
npm run dev        # http://localhost:8080
```

## Architecture

Two shells, because a landing page and the product are different places:

```
apps/web/
├── src/
│   ├── routes/                 one file per screen, kebab-case, flat
│   │   ├── __root.tsx          document, providers, error boundary
│   │   ├── index.tsx           landing        → PublicShell
│   │   ├── discover.tsx        product        → AppShell
│   │   ├── match.tsx           ?q=…
│   │   ├── crew.tsx            ?q=…
│   │   ├── community.tsx
│   │   ├── connections.tsx
│   │   ├── messages.tsx        inbox
│   │   ├── messages/$personId.tsx
│   │   ├── person.$personId.tsx
│   │   ├── profile.tsx
│   │   └── profile/edit.tsx
│   ├── components/
│   │   ├── public-shell.tsx    marketing chrome: header, footer, CtaBand
│   │   ├── app-shell.tsx       product chrome: sidebar, phone dock
│   │   ├── logo.tsx            Mark + Wordmark
│   │   ├── monogram.tsx
│   │   ├── person-card.tsx
│   │   ├── search-composer.tsx
│   │   ├── chat-frame.tsx
│   │   ├── connection-actions.tsx
│   │   ├── contact-buttons.tsx
│   │   ├── error-component.tsx
│   │   └── ui/                 primitives: button, input, textarea, label
│   ├── lib/
│   │   ├── people.ts           the 14 neighbours
│   │   ├── community.ts        the board's seeded notes
│   │   ├── match.ts            ranking + crew assembly
│   │   ├── store.ts            profile, connections, messages (localStorage)
│   │   ├── run-search.ts       search → route + explanation
│   │   ├── server/relay-ai.ts  server-only narration
│   │   ├── utils.ts            cn()
│   │   └── types.ts
│   └── styles.css              Tailwind v4 theme + structural utilities
├── public/
└── vercel.json
```

**Rules this repo follows**

- A screen is a file in `src/routes/`; it picks a shell and nothing else.
- `PublicShell` for anything a stranger sees, `AppShell` for anything behind the product. They share
  the logo and the tokens, never the layout.
- Design tokens live in `src/styles.css`: `--color-paper|ink|card|moss|forest|sky`, `--font-display`,
  `--shadow-hard*`, and the utilities `border-thick`, `chunky`. No ad-hoc `border-[3px]` in components.
- Data lives in `lib/`, components never import a route.

## Editing

| To change… | Edit |
| --- | --- |
| The people, skills, walk times | `src/lib/people.ts` |
| The board's seeded notes | `src/lib/community.ts` |
| How a need is ranked | `src/lib/match.ts` |
| Your profile, connections, messages | `src/lib/store.ts` |
| Colours, type, borders | `src/styles.css` |

**Reset demo** on the profile screen puts the store back to its seed.
