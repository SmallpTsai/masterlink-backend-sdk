import { MasterlinkSDK, Mode, Account } from 'masterlink-sdk';
import { 
  LoginCredentials, 
  StockQuote, 
  StockHistoricalData, 
  StockClosePrice, 
  TradingDayStatus,
  MasterlinkBackendConfig,
  ReauthEvent,
  ReauthCallback
} from './types';

/**
 * Masterlink Backend SDK
 * 專為後端應用程式設計的 Masterlink SDK 封裝
 */
export class MasterlinkBackendSDK {
  private sdk: MasterlinkSDK;
  private account: Account | null = null;
  private loginCredentials: LoginCredentials | null = null;
  private isReconnecting = false;
  private reauthCallbacks: ReauthCallback[] = [];
  private config: Required<MasterlinkBackendConfig>;

  constructor(config: MasterlinkBackendConfig = {}) {
    this.config = {
      logger: {
        info: console.log,
        error: console.error,
        warn: console.warn,
        debug: console.debug
      },
      ...config
    };

    this.sdk = new MasterlinkSDK(null);
    this.setupReauthHandlers();
  }

  /**
   * 登入並取得帳戶資訊
   */
  public login(credentials: LoginCredentials): Account[] {
    try {
      this.loginCredentials = credentials;
      this.config.logger.info('開始登入...');

      const accounts = this.sdk.login(
        credentials.personalId,
        credentials.password,
        credentials.certPath,
        credentials.certPass
      );

      if (accounts.length > 0) {
        const account = accounts[0];
        if (account) {
          this.account = account;
          try {
            // this can be only called once, 2nd call will throw error, so we need to catch and ignore it
            this.sdk.registerApiAuth(account);
          } catch (error) {
          }
          this.sdk.initRealtime(account, Mode.Normal);
        }
        
        this.config.logger.info('登入成功');
        return accounts;
      } else {
        throw new Error('登入失敗：未取得帳戶資訊');
      }
    } catch (error) {
      this.config.logger.error('登入失敗', error as Error);
      throw error;
    }
  }

  /**
   * 取得股票即時報價
   */
  public async getStockQuote(symbol: string): Promise<StockQuote> {
    if (!this.account) {
      throw new Error('請先登入');
    }

    try {
      const client = this.sdk.marketdata?.restClient;
      if (!client) {
        throw new Error('REST Client 未初始化');
      }

      const quote = await client.stock.intraday.quote({ symbol });
      
      return {
        symbol: quote.symbol,
        name: quote.name,
        lastPrice: quote.lastPrice,
        lastSize: quote.lastSize,
        openPrice: quote.openPrice,
        highPrice: quote.highPrice,
        lowPrice: quote.lowPrice,
        closePrice: quote.closePrice,
        change: quote.change,
        changePercent: quote.changePercent,
        bids: quote.bids,
        asks: quote.asks,
        total: quote.total
      };
    } catch (error) {
      this.config.logger.error(`取得股票報價失敗: ${symbol}`, error as Error);
      throw error;
    }
  }

  /**
   * 取得股票歷史資料
   */
  public async getStockHistoricalData(
    symbol: string, 
    fromDate: string, 
    toDate: string
  ): Promise<StockHistoricalData> {
    if (!this.account) {
      throw new Error('請先登入');
    }

    try {
      const client = this.sdk.marketdata?.restClient;
      if (!client) {
        throw new Error('REST Client 未初始化');
      }

      const data = await client.stock.historical.candles({
        symbol,
        from: fromDate,
        to: toDate
      });

      return {
        symbol: data.symbol,
        type: data.type,
        exchange: data.exchange,
        market: data.market,
        data: data.data
      };
    } catch (error) {
      this.config.logger.error(`取得歷史資料失敗: ${symbol}`, error as Error);
      throw error;
    }
  }

  /**
   * 取得股票收盤價
   */
  public async getStockClosePrices(
    symbol: string, 
    fromDate: string, 
    toDate: string
  ): Promise<StockClosePrice[]> {
    const historicalData = await this.getStockHistoricalData(symbol, fromDate, toDate);
    
    return historicalData.data.map(item => ({
      date: item.date,
      close: item.close
    }));
  }

  /**
   * 檢查指定日期是否為交易日
   */
  public isTradingDay(date: string): TradingDayStatus {
    if (!this.account) {
      throw new Error('請先登入');
    }

    try {
      const schedule = this.sdk.getMarketTime(this.account, date);
      
      return {
        isTradingDay: schedule.isTradingDay,
        regularHours: schedule.regular,
        lastTradingDay: schedule.lastTradingDay,
        nextTradingDay: schedule.nextTradingDay
      };
    } catch (error) {
      this.config.logger.error(`查詢交易日狀態失敗: ${date}`, error as Error);
      throw error;
    }
  }

  /**
   * 取得下一個交易日
   */
  public getNextTradingDay(date: string): string | null {
    const status = this.isTradingDay(date);
    return status.nextTradingDay;
  }

  /**
   * 取得上一個交易日
   */
  public getLastTradingDay(date: string): string | null {
    const status = this.isTradingDay(date);
    return status.lastTradingDay;
  }

  /**
   * 批量檢查多個日期的交易狀態
   */
  public async checkMultipleTradingDays(dates: string[]): Promise<Record<string, TradingDayStatus>> {
    const results: Record<string, TradingDayStatus> = {};
    
    for (const date of dates) {
      try {
        results[date] = this.isTradingDay(date);
      } catch (error) {
        this.config.logger.error(`檢查交易日失敗: ${date}`, error as Error);
        results[date] = {
          isTradingDay: false,
          regularHours: { openTime: '', closeTime: '' },
          lastTradingDay: '',
          nextTradingDay: ''
        };
      }
    }
    
    return results;
  }

  /**
   * 取得指定日期範圍內的所有交易日
   */
  public async getTradingDaysInRange(startDate: string, endDate: string): Promise<string[]> {
    const tradingDays: string[] = [];
    const currentDate = new Date(startDate);
    const end = new Date(endDate);
    
    while (currentDate <= end) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (dateStr) {
        try {
          const status = this.isTradingDay(dateStr);
          if (status.isTradingDay) {
            tradingDays.push(dateStr);
          }
        } catch (error) {
          this.config.logger.warn(`跳過日期 ${dateStr}: ${error}`);
        }
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return tradingDays;
  }

  /**
   * 註冊重新認證事件回調
   */
  public onReauth(callback: ReauthCallback): void {
    this.reauthCallbacks.push(callback);
  }

  /**
   * 移除重新認證事件回調
   */
  public offReauth(callback: ReauthCallback): void {
    const index = this.reauthCallbacks.indexOf(callback);
    if (index > -1) {
      this.reauthCallbacks.splice(index, 1);
    }
  }

  /**
   * 設定重新認證事件處理器
   */
  private setupReauthHandlers(): void {
    const wsClient = this.sdk.marketdata?.webSocketClient;
    if (!wsClient) return;

    wsClient.on('unauthenticated', async () => {
      this.config.logger.warn('WebSocket Token 過期，開始重新認證...');
      if (!this.isReconnecting) {
        this.isReconnecting = true;
        await this.handleReauth();
        this.isReconnecting = false;
      }
    });

    wsClient.on('authenticated', () => {
      this.config.logger.info('重新認證成功');
      this.triggerReauthEvent('reauth_success');
    });
  }

  /**
   * 處理重新認證
   */
  private async handleReauth(): Promise<void> {
    if (!this.loginCredentials) {
      this.config.logger.error('無法重新認證：缺少登入資訊');
      this.triggerReauthEvent('reauth_failed', new Error('缺少登入資訊'));
      return;
    }

    try {
      this.triggerReauthEvent('reauth_required');
      
      const accounts = this.sdk.login(
        this.loginCredentials.personalId,
        this.loginCredentials.password,
        this.loginCredentials.certPath,
        this.loginCredentials.certPass
      );

      if (accounts.length > 0) {
        const account = accounts[0];
        if (account) {
          this.account = account;
          this.sdk.registerApiAuth(account);
          this.sdk.initRealtime(account, Mode.Normal);
        }
        
        const wsClient = this.sdk.marketdata?.webSocketClient;
        if (wsClient) {
          await wsClient.connect();
        }
        
        this.config.logger.info('重新認證完成');
      } else {
        throw new Error('重新認證失敗：未取得帳戶資訊');
      }
    } catch (error) {
      this.config.logger.error('重新認證失敗', error as Error);
      this.triggerReauthEvent('reauth_failed', error as Error);
    }
  }

  /**
   * 觸發重新認證事件
   */
  private triggerReauthEvent(type: ReauthEvent['type'], error?: Error): void {
    const event: ReauthEvent = {
      type,
      timestamp: new Date(),
      ...(error && { error })
    };

    this.reauthCallbacks.forEach(callback => {
      try {
        callback(event);
      } catch (callbackError) {
        this.config.logger.error('重新認證回調執行失敗', callbackError as Error);
      }
    });
  }

  /**
   * 取得內部 SDK 實例（僅供進階使用）
   */
  public getInternalSDK(): MasterlinkSDK {
    return this.sdk;
  }

  /**
   * 取得當前帳戶資訊
   */
  public getCurrentAccount(): Account | null {
    return this.account;
  }

  /**
   * 檢查是否已登入
   */
  public isLoggedIn(): boolean {
    return this.account !== null;
  }
}

// 匯出型別
export * from './types'; 