export interface IApiCoin {
  rank: number;
  id: string;
  name: string;
  symbol: string;
  price: number;
  marketCap: number;
  volume24h: number;
  change24h: number;
  updatedAt: string;
}

export interface IApiChartPoint {
  symbol: string;
  value: number;
}

export interface IApiDailySeries {
  id: string;
  values: (number | null)[];
}

export interface IApiMarketHistory {
  startDate: string;
  volume: IApiDailySeries[];
  movers: IApiDailySeries[];
}

export interface IApiDashboard {
  asOf: string;
  coins: IApiCoin[];
  share: IApiChartPoint[];
  history: IApiMarketHistory;
}
