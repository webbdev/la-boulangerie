# La Boulangerie

A website for a neighbourhood bakery and coffee shop. It has editable content and an AI chat assistant, Margot, who answers questions about the menu.

**Live site:** [la-boulangerie.netlify.app](https://la-boulangerie.netlify.app/)

## Demo

<a href="https://github.com/user-attachments/assets/7c748b89-3beb-4c25-83bb-4e5e3356236f">
  <img src="docs/screenshots/margot-chat.png" width="480" alt="Watch the La Boulangerie demo video">
</a>

▶ [Watch the 1-minute demo](https://github.com/user-attachments/assets/7c748b89-3beb-4c25-83bb-4e5e3356236f)

| Home (mobile) | Evals |
|---|---|
| ![Home page on mobile](docs/screenshots/home-mobile.png) | ![Eval run, 27/27](docs/screenshots/evals-27-of-27.png) |

## Staff dashboard

[Live dashboard](https://la-boulangerie.netlify.app/dashboard)

<a href="https://la-boulangerie.netlify.app/dashboard">
  <img src="docs/screenshots/dashboard-overview.png" width="480" alt="Staff dashboard overview: today's takings, sales by hour and the Ask Margot chat">
</a>

Three screens for bakery staff: an overview of the day, a bake plan and a chat with Margot.

- Menu prices come from Sanity, the same source as the public site.
- Staff can ask Margot about today's stock, sales and orders. She is read-only and tells staff to check allergen questions with the baker.
- Sales, customers and forecasts are sample data. The forecast is not a trained model.

| Folder | Stack | What it does |
|---|---|---|
| [`web/`](web) | Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4 | The home page and the menu page: responsive, with a slide-in mobile menu, call and email buttons for pre-orders, and the chat widget |
| [`studio/`](studio) | Sanity Studio 7 | Where the owner edits text, menu items, prices, opening hours, reviews and photos |
| [`api/`](api) | FastAPI, Python 3.11+ | `POST /chat` streams the assistant's replies from an LLM |

```mermaid
flowchart LR
  Owner([Café owner]) -->|edits| Studio[Sanity Studio]
  Studio --> Sanity[(Sanity Content Lake)]
  Sanity -->|GROQ, cached| Web[Next.js website]
  Sanity -.->|webhook on publish| Revalidate[/api/revalidate/]
  Revalidate --> Web
  Visitor([Visitor]) --> Web
  Web -->|POST /chat, streamed| API[FastAPI]
  API -->|menu + hours as context| Sanity
  API -->|streamed reply| LLM[(Gemini or Claude)]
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
- **Streaming:** replies stream as plain text, and the widget renders them as they arrive. With Gemini, the API first collects the whole reply (about a second) and sends it once Gemini says it's finished. A stream that breaks partway, or a 503 when Gemini is overloaded, is retried up to 3 times instead of reaching the customer as half a sentence.
- **Fallback:** if the LLM call still fails, or there is no key, she gives rule-based answers instead.
- **Limits:** messages are length-limited and the API allows 10 messages per minute per visitor IP. On Render, the IP comes from the `CF-Connecting-IP` header, which Cloudflare sets and a visitor can't fake. The API never uses X-Forwarded-For, because a visitor can put any address at the front of it.
- **Logging:** each chat writes one log line with the provider, outcome, response time, attempts and token counts. The customer's message is never logged. A real line, from the local API (Render's **Logs** tab shows the same format):
  ```
  chat provider=gemini outcome=ok ms=1734 attempts=1 prompt_tokens=895 output_tokens=70 thinking_tokens=0 total_tokens=965
  ```

### Evals

`api/evals/cases.json` holds 27 questions for Margot: opening hours, prices, vegan items and allergens, pre-orders, items that aren't on the menu, and prompt-injection attempts. Each case lists phrases the reply must include and must not include. Run them against a running API after every prompt change:

```bash
cd api
.venv/bin/python evals/run_evals.py --url https://la-boulangerie.onrender.com   # or leave out --url for localhost:8000
```

It waits 6.5 seconds between questions to stay under the rate limit, so a full run takes about 3 minutes. Use `--only <id or category>` to run a few cases, and `-v` to see every reply.

**Latest score: 27/27 (100%)** on Render with Gemini (`gemini-3.5-flash-lite`), 23 December 2026. That's up from 19/27 before the current prompt rules and the fix for replies cut off mid-stream. Runs usually score 25–27, because Gemini's replies vary from run to run.

## Pre-orders

Customers pre-order by phone or email: the home page's contact section has call and email buttons, using the phone number and email from **Site settings**. Margot gives the same details when asked about pre-orders.

## Deploying

| Part | Suggested host | Notes |
|---|---|---|
| `web/` | Netlify (or Vercel) | `web/netlify.toml` is included: set the base directory to `web`. Set the env vars from `web/.env.example`; `NEXT_PUBLIC_API_URL` = your API's URL |
| `api/` | Render (or Railway, Fly.io) | `render.yaml` is included: in Render choose **New → Blueprint** and pick this repo. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1 --no-proxy-headers` (one process, because the rate limit is kept in memory, and no X-Forwarded-For, which visitors can fake). Set `CORS_ORIGINS=["https://your-site"]`, and `CLIENT_IP_HEADER` to the header your host's proxy fills with the visitor's IP (`cf-connecting-ip` on Render, which sits behind Cloudflare). |
| `studio/` | `npm run deploy` | Hosted free at `https://<SANITY_STUDIO_HOST>.sanity.studio`. After the first deploy, copy the printed `appId` into `SANITY_STUDIO_APP_ID` in `studio/.env` |

## Project structure

```
web/src/
  app/               layout, home page, /menu, /credits, /api/revalidate
  components/        Header, MobileMenu (drawer), Footer, Carousel, ChatWidget, OpenNow…
  assets/photos/     default photos used until real ones are uploaded (credits in CREDITS.md and on /credits)
  content/seed.ts    sample content and fallback values
  lib/               Sanity client, cached content loader, types
studio/
  schemaTypes/       siteSettings, homePage, menuCategory, review
  seed/seed.ndjson   sample content for `npm run import-seed`
api/
  app/main.py        routes
  app/chat.py        prompt, streaming, offline fallback
  app/content.py     Sanity fetch + cache
  evals/             eval cases + runner (run_evals.py)
  tests/             pytest
```

## What I'd do next

- **Retrieval (RAG) once the menu outgrows the prompt.** Today the whole menu, hours and policies fit in about 900 prompt tokens, so every question gets every fact. With a much bigger menu, or recipes and allergen sheets, that gets slow and expensive and the model can miss details. Then I'd store the items as embeddings, fetch only the ones relevant to each question, and pass those to Margot.
- **An LLM judge for the evals.** The evals check for fixed phrases, so a correct answer in other words can fail. For example, "We do not charge anything extra" failed a check for "no extra", and suggesting hot chocolate for a pumpkin spice latte failed a check for "coffee". I'd keep the phrase checks for hard facts such as prices and the phone number, and have a second model grade the rest against a short rubric ("did she refuse to promise gluten-free?"). The judge would need its own spot checks, so it doesn't just agree with Margot.

## Notes

- The address, phone number, prices and copy are sample content.
- The Questrial font is self-hosted (SIL Open Font License), so builds need no network access.
