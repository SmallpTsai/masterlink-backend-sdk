// 登入認證資訊
export interface LoginCredentials {
  personalId: string;
  password: string;
  certPath: string;
  certPass?: string | undefined | null;
}

// 股票即時報價資料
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

// 股票歷史資料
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

// 股票收盤價資料
export interface StockClosePrice {
  date: string;
  close: number;
}

// 交易日狀態
export interface TradingDayStatus {
  isTradingDay: boolean;
  regularHours: {
    openTime: string;
    closeTime: string;
  };
  lastTradingDay: string;
  nextTradingDay: string;
}

// SDK 配置選項
export interface MasterlinkBackendConfig {
  logger?: {
    info: (message: string) => void;
    error: (message: string, error?: Error) => void;
    warn: (message: string) => void;
    debug: (message: string) => void;
  };
}

// 重新認證事件
export interface ReauthEvent {
  type: 'reauth_required' | 'reauth_success' | 'reauth_failed';
  timestamp: Date;
  error?: Error;
}

// 事件回調函數
export type ReauthCallback = (event: ReauthEvent) => void; 