import type { IApiCoin } from "@/shared/api/interfaces/dashboard";

export const shortcuts = ["gainers", "losers", "volume", "compare"] as const;
export type Shortcut = (typeof shortcuts)[number];
export type Query = Shortcut | "leaders" | "details" | "help";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function marketQuery(
  text: string,
  coins: IApiCoin[],
  action?: Shortcut,
) {
  const input = normalize(text);
  // Resolve longer names first so "Bitcoin Cash" does not also select Bitcoin.
  const words = (value: string) =>
    normalize(value)
      .split(/[^a-z0-9_]+/)
      .filter(Boolean)
      .join(" ");
  let remaining = " " + words(input) + " ";
  const matches: IApiCoin[] = [];
  for (const coin of [...coins].sort((a, b) => b.name.length - a.name.length)) {
    const name = " " + words(coin.name) + " ";
    if (remaining.includes(name)) {
      matches.push(coin);
      remaining = remaining.replaceAll(name, " ");
    }
  }
  const tokens = remaining.split(" ");
  for (const coin of coins) {
    const symbol = normalize(coin.symbol);
    if (
      tokens.includes(symbol) &&
      (symbol.length > 1 || input === symbol) &&
      !matches.includes(coin)
    )
      matches.push(coin);
  }
  if (action === "compare") {
    return {
      kind: "compare",
      rows: coins.filter((c) => c.id === "bitcoin" || c.id === "ethereum"),
    } as const;
  }
  if (!action && matches.length) {
    const exact = matches.find(
      (c) => normalize(c.name) === input || normalize(c.symbol) === input,
    );
    const rows = exact ? [exact] : matches.slice(0, 5);
    return { kind: rows.length > 1 ? "compare" : "details", rows } as const;
  }

  let kind: Query = action ?? "help";
  if (!action) {
    if (/gainer|winner|up today|alta|subi|\bvaloriz/.test(input))
      kind = "gainers";
    else if (/loser|loss|down today|queda|cai|baixa|desvaloriz/.test(input))
      kind = "losers";
    else if (/volume|negociad/.test(input)) kind = "volume";
    else if (/top|ranking|market cap|capitaliza/.test(input)) kind = "leaders";
  }
  const rows = [...coins];
  switch (kind) {
    case "gainers":
      rows.sort((a, b) => b.change24h - a.change24h);
      break;
    case "losers":
      rows.sort((a, b) => a.change24h - b.change24h);
      break;
    case "volume":
      rows.sort((a, b) => b.volume24h - a.volume24h);
      break;
    case "leaders":
      rows.sort((a, b) => a.rank - b.rank);
      break;
    default:
      return { kind: "help", rows: [] } as const;
  }
  return { kind, rows: rows.slice(0, 5) };
}
