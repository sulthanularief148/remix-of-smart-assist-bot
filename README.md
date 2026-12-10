# Smart Assist Bot — AI Customer Support Chatbot

**Live:** [smart-bot-api.netlify.app](https://smart-bot-api.netlify.app)

An AI support assistant for a demo recharge and bill-payment app ("eRecharge") that combines a FAQ knowledge base with LLM tool calling to answer account questions, built with React, TypeScript and a Supabase Edge Function.

## Overview

Smart Assist Bot shows how a customer-support chatbot can mix two kinds of answers in one conversation:

- **Knowledge answers** — questions about accounts, recharges, payments, refunds, security, offers and support are answered from a curated FAQ knowledge base (a lightweight retrieval step over keyword-tagged entries).
- **Account answers** — questions such as "what is my balance?" or "show my last transactions" are answered by calling account tools that return the user's profile, balance and transactions.

The chat window sends the conversation to a Supabase Edge Function. The function calls Google Gemini 2.5 Flash through the Lovable AI gateway with a set of tool definitions, runs any tools the model asks for, and returns the final reply together with its source (knowledge base or API) so the UI can label each answer.

This is a demo project: authentication and account data are mocked in the frontend and the edge function, so it runs without a real payments backend.

## Key features

- Floating chat widget with minimise, typing indicator and welcome message
- LLM tool calling: `get_user_profile`, `get_transactions`, `get_transaction_by_id`, `get_account_balance`, `search_knowledge_base`
- Source labels on replies (knowledge base vs account API)
- Client-side intent detection service (regex patterns for greetings and account queries) and keyword-scored FAQ search
- Dashboard with balance, recent transactions and activity summary
- Demo sign-in and sign-up with protected routes (`/` dashboard, `/auth` sign in)
- shadcn/ui component library, responsive layout and toast notifications

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui (Radix UI), lucide-react |
| Data fetching | TanStack Query |
| Routing | React Router |
| Backend | Supabase Edge Function (Deno) |
| AI | Google Gemini 2.5 Flash via the Lovable AI gateway, OpenAI-style tool calling |

## Project structure

```
src/
  pages/                    Dashboard, Auth, NotFound
  components/chat/          ChatWindow, ChatMessage, ChatTrigger, TypingIndicator
  components/ui/            shadcn/ui components
  contexts/AuthContext.tsx  demo authentication (localStorage session)
  services/
    knowledgeBase.ts        FAQ entries and keyword search
    intentDetection.ts      intent classification (greeting, API, knowledge)
    dummyApi.ts             mock profile, balance and transaction API
  integrations/supabase/    Supabase client and generated types
supabase/
  functions/chat/index.ts   chat edge function: tools, knowledge base, LLM calls
  migrations/               database migration (schema only)
  config.toml               Supabase project config
```

## Getting started

### Prerequisites

- Node.js 18 or later and npm (a `bun.lockb` is also included)
- A Supabase project and the Supabase CLI to deploy the edge function

### Install and run

```bash
git clone https://github.com/sulthanularief148/remix-of-smart-assist-bot.git
cd remix-of-smart-assist-bot
npm install
npm run dev
```

Sign in with one of the demo accounts defined in `src/contexts/AuthContext.tsx`, or create a demo account on the sign-up form.

### Environment variables

Frontend (`.env` at the project root, values from your Supabase project's API settings):

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon (publishable) key |
| `VITE_SUPABASE_PROJECT_ID` | Supabase project ID |

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
VITE_SUPABASE_PROJECT_ID=your-project-id
```

Edge function secret (set with `supabase secrets set`):

| Variable | Purpose |
| --- | --- |
| `LOVABLE_API_KEY` | API key for the Lovable AI gateway used by the `chat` function |

### Deploy the edge function

```bash
supabase functions deploy chat
supabase secrets set LOVABLE_API_KEY=your-key
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Author

Built by Sulthanul Arief — WebFarm Technovate (https://webfarmtech.com) · https://arief.pro
