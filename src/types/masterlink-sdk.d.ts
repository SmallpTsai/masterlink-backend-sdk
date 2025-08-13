declare module 'masterlink-sdk' {
  export const enum BSAction {
    Buy = 'Buy',
    Sell = 'Sell'
  }

  export const enum TimeInForce {
    ROD = 'ROD',
    FOK = 'FOK',
    IOC = 'IOC'
  }

  export const enum OrderType {
    Stock = 'Stock',
    Margin = 'Margin',
    Short = 'Short',
    DayTradeShort = 'DayTradeShort',
    Unsupport = 'Unsupport'
  }

  export const enum PriceType {
    Limit = 'Limit',
    Market = 'Market',
    LimitUp = 'LimitUp',
    LimitDown = 'LimitDown',
    Reference = 'Reference'
  }

  export const enum MarketType {
    Common = 'Common',
    Fixing = 'Fixing',
    Odd = 'Odd',
    IntradayOdd = 'IntradayOdd',
    Emg = 'Emg'
  }

  export const enum QueryType {
    All = 0,
    Reservation = 1,
    RegularSession = 2,
    Cancelable = 3,
    Failed = 4
  }

  export const enum Mode {
    Normal = 'Normal',
    Debug = 'Debug'
  }

  export interface Account {
    branchName?: string;
    account: string;
    accountType?: string;
    sMark?: string;
    name?: string;
  }

  export interface TradingSchedule {
    regular: TimeRange;
    afterMarket: TimeRange;
    oddLot: TimeRange;
    intradayOddLot: TimeRange;
    emg: TimeRange;
    isTradingDay: boolean;
    lastTradingDay: string;
    nextTradingDay: string;
    nextTradingDay2: string;
  }

  export interface TimeRange {
    openTime: string;
    closeTime: string;
  }

  export interface StockQuote {
    symbol: string;
    name: string;
    lastPrice: number;
    lastSize: number;
    openPrice: number;
    highPrice: number;
    lowPrice: number;
    closePrice: number;
    change: number;
    changePercent: number;
    bids: Array<{ price: number; size: number }>;
    asks: Array<{ price: number; size: number }>;
    total: {
      tradeValue: number;
      tradeVolume: number;
      transaction: number;
    };
  }

  export interface StockHistoricalData {
    symbol: string;
    type: string;
    exchange: string;
    market: string;
    data: Array<{
      date: string;
      open: number;
      high: number;
      low: number;
      close: number;
      volume: number;
      turnover: number;
      change: number;
    }>;
  }

  export interface RestClient {
    stock: {
      intraday: {
        quote: (params: { symbol: string }) => Promise<StockQuote>;
        trades: (params: { symbol: string }) => Promise<any>;
        candles: (params: { symbol: string; timeframe?: string }) => Promise<any>;
        volumes: (params: { symbol: string }) => Promise<any>;
      };
      historical: {
        candles: (params: { symbol: string; from: string; to: string }) => Promise<StockHistoricalData>;
        stats: (params: { symbol: string; from: string; to: string }) => Promise<any>;
      };
      snapshot: {
        quotes: (params: { symbols: string[] }) => Promise<any>;
        movers: (params: { direction: string }) => Promise<any>;
        actives: (params: { direction: string }) => Promise<any>;
      };
    };
  }

  export interface WebSocketClient {
    on(event: string, callback: (data: any) => void): void;
    connect(): Promise<void>;
    subscribe(params: any): void;
    unsubscribe(params: any): void;
  }

  export declare class MasterlinkSDK {
    constructor(url: string | null);
    
    login(personalId: string, password: string, certPath: string, certPass?: string | undefined | null): Account[];
    registerApiAuth(account: Account): void;
    initRealtime(account: Account, mode?: Mode): void;
    getMarketTime(account: Account, date: string): TradingSchedule;
    
    marketdata?: {
      webSocketClient: WebSocketClient;
      restClient: RestClient;
    };
  }
} 