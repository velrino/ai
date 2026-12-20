import { marketHistory } from "./market-history.mjs";
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const source =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false";
async function loadCoins() {
  if (process.argv.includes("--from-snapshot")) {
    const snapshot = new URL(
      "../public/data/crypto/dashboard/top.json",
      import.meta.url,
    );
    return JSON.parse(await readFile(snapshot, "utf8")).records;
  }
  const response = await fetch(source);
  if (!response.ok) throw new Error(`CoinGecko HTTP ${response.status}`);
  const data = await response.json();
  return data.map((coin) => ({
    rank: coin.market_cap_rank,
    id: coin.id,
    name: coin.name,
    symbol: coin.symbol.toUpperCase(),
    price: coin.current_price,
    marketCap: coin.market_cap,
    volume24h: coin.total_volume,
    change24h: coin.price_change_percentage_24h,
    updatedAt: coin.last_updated,
  }));
}
const coins = await loadCoins();
assert.equal(coins.length, 50);
assert.equal(new Set(coins.map((coin) => coin.id)).size, 50);
coins.forEach((coin, i) => {
  assert.equal(coin.rank, i + 1);
  assert(
    [
      coin.price,
      coin.marketCap,
      coin.volume24h,
      coin.change24h,
      Date.parse(coin.updatedAt),
    ].every(Number.isFinite),
  );
});
const asOf = coins
  .map((coin) => coin.updatedAt)
  .sort()
  .at(-1);
const total = coins.reduce((sum, coin) => sum + coin.marketCap, 0);
const share = coins.slice(0, 4).map(({ symbol, marketCap }) => ({
  symbol,
  value: (100 * marketCap) / total,
}));
share.push({
  symbol: "other",
  value: 100 - share.reduce((sum, row) => sum + row.value, 0),
});
const files = {
  "top": { source, records: coins },
  "market-share": { source, records: share },
  ...(await marketHistory(coins, asOf)),
};
for (const [name, dataset] of Object.entries(files)) {
  const file = new URL(
    `../public/data/crypto/dashboard/${name}.json`,
    import.meta.url,
  );
  const { records, ...metadata } = dataset;
  const output = { ...metadata, asOf, currency: "USD", records };
  await writeFile(file, JSON.stringify(output, null, 2) + "\n");
}
