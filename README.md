# AI Experiments

## Explore the experiences

[Open AI Experiments](https://velrino.github.io/ai/)

| Crypto | CVE | Universe |
| :---: | :---: | :---: |
| [![Crypto homepage with an animated Bitcoin coin](DOCS/ASSETS/CRYPTO/home.png)](https://velrino.github.io/ai/?domain=crypto) | [![CVE homepage with a city of color-coded vulnerability towers](DOCS/ASSETS/CVE/home.png)](https://velrino.github.io/ai/?domain=cve) | [![Universe homepage with a sunlit view of Earth](DOCS/ASSETS/UNIVERSE/home.png)](https://velrino.github.io/ai/?domain=universe) |
| [![Scroll preview through the Crypto homepage](DOCS/ASSETS/CRYPTO/home-scroll.webp)](https://velrino.github.io/ai/?domain=crypto) | [![Scroll preview through the CVE homepage](DOCS/ASSETS/CVE/home-scroll.webp)](https://velrino.github.io/ai/?domain=cve) | [![Scroll preview through the Universe homepage](DOCS/ASSETS/UNIVERSE/home-scroll.webp)](https://velrino.github.io/ai/?domain=universe) |
| [Open home](https://velrino.github.io/ai/?domain=crypto) | [Open home](https://velrino.github.io/ai/?domain=cve) | [Open home](https://velrino.github.io/ai/?domain=universe) |
| [View source](FRONTEND/WEB/src/modules/home/crypto/) | [View source](FRONTEND/WEB/src/modules/home/cve/) | [View source](FRONTEND/WEB/src/modules/home/universe/) |
| [![Market dashboard screenshot](DOCS/ASSETS/CRYPTO/dashboard.png)](https://velrino.github.io/ai/admin/?domain=crypto) | [![Vulnerability dashboard screenshot](DOCS/ASSETS/CVE/dashboard.png)](https://velrino.github.io/ai/admin/?domain=cve) | [![Solar System dashboard screenshot](DOCS/ASSETS/UNIVERSE/dashboard.png)](https://velrino.github.io/ai/admin/?domain=universe) |
| [Market dashboard](https://velrino.github.io/ai/admin/?domain=crypto) | [Vulnerability dashboard](https://velrino.github.io/ai/admin/?domain=cve) | [Solar System dashboard](https://velrino.github.io/ai/admin/?domain=universe) |

I use this personal project to learn about AI by building small experiments. Each domain has its own homepage. All domains use the [same admin dashboard](FRONTEND/WEB/src/modules/dashboard/). Adapters supply chart data, labels, controls and table columns.

[Open the dashboard in English](https://velrino.github.io/ai/admin/?lang=en-US) · [Abrir em português](https://velrino.github.io/ai/admin/?lang=pt-BR)

## Switch dashboard contexts

The first visit to the homepage without a `domain` parameter opens an experience picker. A browser storage flag keeps it from opening again automatically. Direct domain links skip it.

Choose a context in the header and select **Apply** to stay on the same page in a different domain. The URL stores the selection alongside the language. Use `?domain=crypto` for the market dashboard, `?domain=cve` for vulnerability triage or `?domain=universe` for the Solar System atlas. Missing or unknown domains default to Crypto.

The CVE view uses [fictional findings](FRONTEND/WEB/public/data/security/dashboard/findings.json) for its counts, daily chart, table and summary. It has no live security feed. The [domain registry](FRONTEND/WEB/src/lib/domains/registry.ts) connects each adapter to a local provider. Future server providers can implement the [same data contract](FRONTEND/WEB/src/shared/dashboard/types.ts).

The [Solar System atlas](FRONTEND/WEB/src/modules/home/universe/) uses a [local planet catalog](FRONTEND/WEB/public/data/universe/dashboard/planets.json) based on the [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). Orbit progress is elapsed days divided by the mean orbital period. Planet artwork is illustrative.

## Explore the homepages

Scroll or use the chapter buttons to pull back from each scene. The system reduced motion preference stops ambient animation and switches directly between chapters.

- [Crypto](https://velrino.github.io/ai/?domain=crypto) moves from Bitcoin to the top 50 and a transaction network before revealing a globe with illustrative routes. The last two scenes read rolling Bitcoin and Ethereum totals from [Blockchair](https://api.blockchair.com/stats) once a minute while visible. One animated pulse represents roughly 1,000 transactions. An offline illustration replaces the count if the request fails.
- [CVE](https://velrino.github.io/ai/?domain=cve) maps sample findings to product towers and ends on an illustrative globe. Network locations are fictional.
- [Universe](https://velrino.github.io/ai/?domain=universe) travels from Earth through the Solar System and Milky Way to a procedural galaxy field. Both globe views use [NASA’s Blue Marble](https://commons.wikimedia.org/wiki/File:Land_ocean_ice_2048.jpg).

## Try the dashboard assistant

In CVE and Universe, open the assistant to summarize the data, list key figures or search table records by keyword. In Crypto, the same panel supports market comparisons and asset cards.

Open the blue orb on the dashboard or press **Ctrl+J** (**⌘+J** on macOS). Try one of these prompts, then compare the answer with the charts and the searchable ranking.

| Prompt | What you’ll see |
| --- | --- |
| `BTC` | Bitcoin’s price, 24-hour change, market cap, volume and seven-day trend |
| `BTC vs ETH` | Side-by-side cards you can scroll through |
| `Top gainers` | The five biggest gains over the last 24 hours in the snapshot |

The assistant matches names, symbols and keywords in English and Brazilian Portuguese. It uses the same [CoinGecko snapshot](FRONTEND/WEB/public/data/crypto/dashboard/) as the dashboard, covering 50 coins and up to 365 days of history. Prices are in USD. The dashboard shows when the snapshot was taken.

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
- [Dashboard](FRONTEND/WEB/src/modules/dashboard/) displays market share, trading volume, price changes and the top 50 table.
- [Data layer](FRONTEND/WEB/src/shared/api/) loads the local JSON files. To refresh them from CoinGecko, run `node scripts/dashboard-data.mjs` from `FRONTEND/WEB`.

## Add a domain

Create a module under `FRONTEND/WEB/src/modules/` with its own `home.tsx`, `dashboard.tsx` and adapter. Add its ID to [DomainId](FRONTEND/WEB/src/shared/dashboard/types.ts), wire its provider into the [registry](FRONTEND/WEB/src/lib/domains/registry.ts), then register both lazy pages in [DomainPage](FRONTEND/WEB/src/app/domain-page.tsx). Add a [switcher icon](FRONTEND/WEB/src/shared/dashboard/context-switcher-modal.tsx) and labels in both language catalogs. Keep reusable primitives, API clients, hooks and utilities under [shared](FRONTEND/WEB/src/shared/).

## Check and deploy

From `FRONTEND/WEB`, run `pnpm typecheck` to check types and `PAGES_BASE_PATH=/ai pnpm build` to generate the static site in `out/`.

The [GitHub Pages workflow](.github/workflows/pages.yml) publishes changes to `FRONTEND/WEB/` or the workflow itself when they reach `master`. It also supports manual deployments from GitHub Actions.
