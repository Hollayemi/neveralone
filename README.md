# Never Alone (web app)

Private Christian support: share a struggle, be matched with a consultant, keep a journey calendar,
pray in groups and ask for someone at the moment you need it. The API lives in
[neveralone_be](https://github.com/Hollayemi/neveralone_be).

## Run it

Start the API first, then:

```bash
npm ci
cp .env.example .env.local
npm run dev          # http://localhost:3000
```

For production: `npm run build && npm start`.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/` | Pages, the web app manifest |
| `components/portal/` | Signed-in screens. The tab list is in `tabs.ts` |
| `components/admin/` | Administrator screens (`/admin`, `/admin/safety`) |
| `lib/content.ts` | Wording for how it works, privacy, safety, terms and questions |
| `public/sw.js` | Offline page and push notifications |

## Install and notifications

The app can be installed from the browser. On an iPhone use Share, then "Add to Home Screen";
push notifications work there only after that. Installing and push need HTTPS (localhost is exempt).

## Before launch

The terms and privacy wording in `lib/content.ts` is a draft. Have a lawyer review it: religion,
health and sex life are sensitive data under Nigeria's Data Protection Act.
