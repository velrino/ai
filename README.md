# AI Experiments

I use this personal project to learn about AI by building small experiments. My current focus is cryptocurrency. The first experiment explores how a chat interface can help someone compare coins and understand market data.

[Open the dashboard in English](https://velrino.github.io/ai/admin/?lang=en-US) · [Abrir em português](https://velrino.github.io/ai/admin/?lang=pt-BR)

## Try the market assistant

Open the blue orb on the dashboard or press **Ctrl+J** (**⌘+J** on macOS). Try one of these prompts, then compare the answer with the charts and the searchable ranking.

| Prompt | What you’ll see |
| --- | --- |
| `BTC` | Bitcoin’s price, 24-hour change, market cap, volume and seven-day trend |
| `BTC vs ETH` | Side-by-side cards you can scroll through |
| `Top gainers` | The five biggest gains over the last 24 hours in the snapshot |

The assistant matches names, symbols and keywords in English and Brazilian Portuguese. It uses the same [CoinGecko snapshot](FRONTEND/WEB/public/data/dashboard/) as the dashboard, covering 50 coins and up to 365 days of history. Prices are in USD. The dashboard shows when the snapshot was taken.

Replies are rule-based. The typing effect is visual, and the app runs without an LLM, API key or live market feed.

## Run locally

The web app uses Next.js, TypeScript, Tailwind CSS, shadcn/ui and Recharts. To match the deployment environment, use Node.js 24 and pnpm 10.

```sh
cd FRONTEND/WEB
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000/admin/](http://localhost:3000/admin/). Use the language picker or add `?lang=pt-BR` to the URL. In **Panel options**, you can dock the chat on either side, switch to a floating window or adjust how messages are sent and displayed. Preferences stay in your browser.

## Explore the code

- [Market queries](FRONTEND/WEB/src/modules/agent/domain/market-query.ts) match prompts to coins and rank the results.
- [Assistant UI](FRONTEND/WEB/src/modules/agent/ui/) renders the animated orb, conversation and market cards.
- [Dashboard](FRONTEND/WEB/src/modules/admin/home/) displays market share, trading volume, price changes and the top 50 table.
- [Data layer](FRONTEND/WEB/src/shared/api/) loads the local JSON files. To refresh them from CoinGecko, run `node scripts/dashboard-data.mjs` from `FRONTEND/WEB`.

## Check and deploy

From `FRONTEND/WEB`, run `pnpm typecheck` to check types and `PAGES_BASE_PATH=/ai pnpm build` to generate the static site in `out/`.

The [GitHub Pages workflow](.github/workflows/pages.yml) publishes changes to `FRONTEND/WEB/` or the workflow itself when they reach `master`. It also supports manual deployments from GitHub Actions.
