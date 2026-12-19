import { readFile, writeFile, mkdir } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

const day = 86400000;
const days = 365;
const endpoint = "https://api.coingecko.com/api/v3/coins";
const cache = new URL("../.next/cache/dashboard/", import.meta.url);

async function history(id, date) {
  const file = new URL(`${date}-${encodeURIComponent(id)}.json`, cache);
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const url = `${endpoint}/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}&interval=daily`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (response.status === 429 && attempt < 3) {
      const seconds = Number(response.headers.get("retry-after")) || 60;
      console.log(`Rate limit. Retrying ${id} in ${seconds + 2}s`);
      await wait((seconds + 2) * 1000);
      continue;
    }
    if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`);
    const { prices, total_volumes } = await response.json();
    const data = { prices, total_volumes };
    if (!prices.some(([time]) => time === Date.parse(date))) {
      throw new Error(`Missing UTC sample for ${id} on ${date}`);
    }
    await writeFile(file, JSON.stringify(data));
    await wait(2100);
    return data;
  }
}

export async function marketHistory(coins, asOf) {
  await mkdir(cache, { recursive: true });
  const date = asOf.slice(0, 10);
  const end = Date.parse(date);
  const dates = Array.from(
    { length: days },
    (_, i) => end - (days - 1 - i) * day,
  );
  const volume = [];
  const movers = [];
  for (const { id } of coins) {
    const data = await history(id, date);
    const prices = new Map(data.prices);
    const volumes = new Map(data.total_volumes);
    if (!prices.has(end))
      throw new Error(`Missing latest daily data for ${id}`);
    volume.push({ id, values: dates.map((time) => volumes.get(time) ?? null) });
    movers.push({ id, values: dates.map((time) => prices.get(time) ?? null) });
    console.log(`Loaded ${volume.length}/${coins.length}: ${id}`);
  }
  const metadata = {
    source: `${endpoint}/{id}/market_chart?vs_currency=usd&days=365&interval=daily`,
    startDate: new Date(dates[0]).toISOString().slice(0, 10),
    interval: "1d",
  };
  return {
    volume: { ...metadata, metric: "volume24h", records: volume },
    movers: { ...metadata, metric: "price", records: movers },
  };
}
