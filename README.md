# La Boulangerie

A website for a neighbourhood bakery and coffee shop. It has editable content and an AI chat assistant, Margot, who answers questions about the menu.

| Folder | Stack | What it does |
|---|---|---|
| [`web/`](web) | Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4 | The home page and the menu page: responsive, with a slide-in mobile menu, a pre-order form and the chat widget |
| [`studio/`](studio) | Sanity Studio 7 | Where the owner edits text, menu items, prices, opening hours, reviews and photos |
| [`api/`](api) | FastAPI, Python 3.11+ | `POST /chat` streams the assistant's replies from an LLM; `POST /orders` stores pre-orders in SQLite |

```mermaid
flowchart LR
  Owner([Café owner]) -->|edits| Studio[Sanity Studio]
  Studio --> Sanity[(Sanity Content Lake)]
  Sanity -->|GROQ, cached| Web[Next.js website]
  Sanity -.->|webhook on publish| Revalidate[/api/revalidate/]
  Revalidate --> Web
  Visitor([Visitor]) --> Web
  Web -->|POST /chat, streamed| API[FastAPI]
  Web -->|POST /orders| API
  API -->|menu + hours as context| Sanity
  API -->|streamed reply| LLM[(Gemini or Claude)]
  API --> DB[(SQLite orders)]
```

Everything runs **without any accounts or keys**. With no setup:

- the website shows the sample content in `web/src/content/seed.ts`;
- the API answers chat from simple built-in rules, using `api/app/seed.json`.

Add Sanity and an LLM key when you're ready.

---

## Quick start

You need Node 20+ and Python 3.11+.

```bash
npm run setup        # npm install for web/ and studio/, a Python venv for api/

npm run dev:api      # terminal 1 → http://localhost:8000/docs
npm run dev:web      # terminal 2 → http://localhost:3000
npm run dev:studio   # terminal 3 → http://localhost:3333 (after Sanity setup below)
```

Run all the checks with `npm test` (pytest, ESLint and TypeScript).

## Connecting Sanity

1. Create a free project at [sanity.io/manage](https://www.sanity.io/manage) and copy the **project ID**.
2. Copy each `.env.example` to `.env` (in `api/` and `studio/`) or to `.env.local` (in `web/`), and fill in the project ID.
3. In the project's **API → CORS origins**, add `http://localhost:3333` with credentials allowed.
4. Load the sample content:
   ```bash
   cd studio
   npx sanity login
   npm run import-seed     # imports seed/seed.ndjson into the production dataset
   ```
5. Run `npm run dev:studio` and edit content. The website picks up changes within an hour (cached).
6. **Optional, for instant updates:** add a webhook in **API → Webhooks**:
   - URL: `https://<your-site>/api/revalidate`
   - Trigger: on create, update and delete
   - HTTP header: `Authorization: Bearer <SANITY_REVALIDATE_SECRET>`

   Use the same secret as `SANITY_REVALIDATE_SECRET` in `web/.env.local`.

**What the owner can edit:**

- **Site settings:** name, address, phone, opening hours, allergen and policy notes, social links.
- **Home page:** every heading and paragraph, plus optional photos that replace the built-in default photos.
- **Menu:** categories and items, each with a price or sizes and dietary tags.
- **Reviews:** customer reviews. Add real ones only; until there are any, the site shows placeholder rows.

## Turning on the AI assistant

Set one key in `api/.env`, then restart the API:

- **Gemini (free tier):** get a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (no billing account needed) and set `GEMINI_API_KEY`. Default model `gemini-3.5-flash-lite`; change it with `GEMINI_MODEL`. On the free tier Google may use the chats to improve its products, so use a paid key if that matters for your customers.
- **Claude:** set `ANTHROPIC_API_KEY` (from console.anthropic.com), and optionally `CHAT_MODEL`. Used only when `GEMINI_API_KEY` is empty.

`http://localhost:8000/health` then reports `"llm": "gemini"` or `"llm": "anthropic"` (`false` with no key).

**How Margot works** (`api/app/chat.py`):

- **Context:** the menu, hours and policies are fetched from Sanity, cached for 5 minutes, and turned into a short plain-text block of facts in the system prompt. She is told to answer only from those facts and to send allergy questions to staff.
- **Streaming:** replies stream as plain text, and the widget renders them as they arrive.
- **Fallback:** if the LLM call fails, or there is no key, she gives rule-based answers instead.
- **Limits:** messages are length-limited and the API allows 10 messages per minute per IP. Orders are checked against the live menu.

## Orders

- The form on the home page posts to `POST /orders`.
- **Validation:** the item must be on the current menu, the date must be between tomorrow and 30 days ahead, and the phone number must look valid.
- **Staff view:** set `ADMIN_TOKEN` in `api/.env`, then list orders with:
  ```bash
  curl -H "Authorization: Bearer $ADMIN_TOKEN" http://localhost:8000/orders
  ```

## Deploying

| Part | Suggested host | Notes |
|---|---|---|
| `web/` | Vercel or Netlify | Set the env vars from `web/.env.example`. `NEXT_PUBLIC_API_URL` = your API's URL |
| `api/` | Render, Railway or Fly.io | Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips="*"` (so the chat rate limit sees each visitor's IP, not the host's proxy). Set `CORS_ORIGINS=["https://your-site"]`. SQLite needs a persistent disk; switch to Postgres for anything bigger |
| `studio/` | `npm run deploy` | Hosted free at `https://<SANITY_STUDIO_HOST>.sanity.studio`. After the first deploy, copy the printed `appId` into `SANITY_STUDIO_APP_ID` in `studio/.env` |

## Project structure

```
web/src/
  app/               layout, home page, /menu, /api/revalidate
  components/        Header, MobileMenu (drawer), Footer, Carousel, OrderForm, ChatWidget, OpenNow…
  assets/photos/     default photos used until real ones are uploaded (credits in CREDITS.md)
  content/seed.ts    sample content and fallback values
  lib/               Sanity client, cached content loader, types
studio/
  schemaTypes/       siteSettings, homePage, menuCategory, review
  seed/seed.ndjson   sample content for `npm run import-seed`
api/
  app/main.py        routes
  app/chat.py        prompt, streaming, offline fallback
  app/content.py     Sanity fetch + cache
  app/orders.py      validation + SQLite
  tests/             pytest
```

## Notes

- The address, phone number, prices and copy are sample content.
- The Questrial font is self-hosted (SIL Open Font License), so builds need no network access.
