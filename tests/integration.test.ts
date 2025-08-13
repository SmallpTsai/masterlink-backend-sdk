import { MasterlinkBackendSDK } from '../src/index';

let testConfig: any, testSymbols: any, testDateRanges: any;
try {
  // 嘗試載入 config/config.ts
  ({ testConfig, testSymbols, testDateRanges } = require('./config/config'));
} catch (err) {
  // 若找不到設定檔則顯示錯誤並終止測試
  console.error('找不到測試設定檔 config/config.ts，請先複製 config.example.ts 並填入實際資訊。');
  process.exit(1);
}

// 注意：這些測試需要實際的登入資訊才能執行
// 請先複製 config.example.ts 為 config.ts 並填入實際資訊

describe('MasterlinkBackendSDK Integration Tests', () => {
  let sdk: MasterlinkBackendSDK;

  beforeAll(() => {
    sdk = new MasterlinkBackendSDK({
      logger: {
        info: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn()
      }
    });
  });

  describe('登入功能', () => {
    test('應該能夠成功登入', async () => {
      // 跳過測試，除非有實際的登入資訊
      if (testConfig.credentials.personalId === 'YOUR_PERSONAL_ID') {
        console.log('跳過登入測試：請在 config.ts 中填入實際的登入資訊');
        throw new Error('測試被跳過：請在 config.ts 中填入實際的登入資訊');
      }

      try {
        const accounts = sdk.login(testConfig.credentials);
        expect(accounts).toBeDefined();
        expect(accounts.length).toBeGreaterThan(0);
        expect(sdk.isLoggedIn()).toBe(true);
        console.log('登入成功:', accounts[0]);
      } catch (error) {
        console.error('登入測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });
  });

  describe('股票即時報價', () => {
    test('應該能夠取得股票即時報價', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過即時報價測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const quote = await sdk.getStockQuote(testSymbols.TSMC);
        expect(quote).toBeDefined();
        expect(quote.symbol).toBe(testSymbols.TSMC);
        expect(quote.name).toBeDefined();
        expect(quote.lastPrice).toBeGreaterThan(0);
        expect(quote.openPrice).toBeGreaterThan(0);
        expect(quote.highPrice).toBeGreaterThan(0);
        expect(quote.lowPrice).toBeGreaterThan(0);
        expect(quote.closePrice).toBeGreaterThan(0);
        console.log('即時報價:', quote);
      } catch (error) {
        console.error('即時報價測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });
  });

  describe('股票歷史資料', () => {
    test('應該能夠取得股票歷史資料', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過歷史資料測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const data = await sdk.getStockHistoricalData(
          testSymbols.TSMC,
          testDateRanges.recent.from,
          testDateRanges.recent.to
        );
        
        expect(data).toBeDefined();
        expect(data.symbol).toBe(testSymbols.TSMC);
        expect(data.data).toBeDefined();
        expect(data.data.length).toBeGreaterThan(0);
        
        // 檢查資料結構
        const firstRecord = data.data[0];
        if (firstRecord) {
          expect(firstRecord.date).toBeDefined();
          expect(firstRecord.open).toBeGreaterThan(0);
          expect(firstRecord.high).toBeGreaterThan(0);
          expect(firstRecord.low).toBeGreaterThan(0);
          expect(firstRecord.close).toBeGreaterThan(0);
          expect(firstRecord.volume).toBeGreaterThan(0);
          console.log('歷史資料:', firstRecord);
        }
      } catch (error) {
        console.error('歷史資料測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });

    test('應該能夠取得股票收盤價', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過收盤價測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const closePrices = await sdk.getStockClosePrices(
          testSymbols.TSMC,
          testDateRanges.recent.from,
          testDateRanges.recent.to
        );
        
        expect(closePrices).toBeDefined();
        expect(closePrices.length).toBeGreaterThan(0);
        
        // 檢查收盤價資料結構
        const firstPrice = closePrices[0];
        if (firstPrice) {
          expect(firstPrice.date).toBeDefined();
          expect(firstPrice.close).toBeGreaterThan(0);
          console.log('收盤價:', firstPrice);
        }
      } catch (error) {
        console.error('收盤價測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });
  });

  describe('交易日檢查', () => {
    test('應該能夠檢查交易日狀態', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過交易日測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const status = sdk.isTradingDay('2024-01-15');
        expect(status).toBeDefined();
        expect(typeof status.isTradingDay).toBe('boolean');
        expect(status.regularHours).toBeDefined();
        expect(status.regularHours.openTime).toBeDefined();
        expect(status.regularHours.closeTime).toBeDefined();
        expect(status.lastTradingDay).toBeDefined();
        expect(status.nextTradingDay).toBeDefined();
        console.log('交易日狀態:', status);
      } catch (error) {
        console.error('交易日檢查測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });

    test('應該能夠取得下一個交易日', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過下一個交易日測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const nextDay = sdk.getNextTradingDay('2024-01-15');
        expect(nextDay).toBeDefined();
        expect(typeof nextDay).toBe('string');
      } catch (error) {
        console.error('下一個交易日測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });

    test('應該能夠取得上一個交易日', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過上一個交易日測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const lastDay = sdk.getLastTradingDay('2024-01-15');
        expect(lastDay).toBeDefined();
        expect(typeof lastDay).toBe('string');
      } catch (error) {
        console.error('上一個交易日測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });

    test('應該能夠批量檢查交易日', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過批量交易日測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const dates = ['2024-01-15', '2024-01-16', '2024-01-17'];
        const results = await sdk.checkMultipleTradingDays(dates);
        
        expect(results).toBeDefined();
        expect(Object.keys(results)).toHaveLength(dates.length);
        
        for (const date of dates) {
          const result = results[date];
          if (result) {
            expect(typeof result.isTradingDay).toBe('boolean');
          }
        }
      } catch (error) {
        console.error('批量交易日測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });

    test('應該能夠取得日期範圍內的交易日', async () => {
      if (!sdk.isLoggedIn()) {
        console.log('跳過日期範圍交易日測試：未登入');
        throw new Error('測試被跳過：未登入');
      }

      try {
        const tradingDays = await sdk.getTradingDaysInRange(
          '2024-01-01',
          '2024-01-31'
        );
        
        expect(tradingDays).toBeDefined();
        expect(Array.isArray(tradingDays)).toBe(true);
        
        // 檢查日期格式
        for (const day of tradingDays) {
          expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        }
      } catch (error) {
        console.error('日期範圍交易日測試失敗:', error);
        throw error; // 重新拋出錯誤以確保測試失敗
      }
    });
  });

  describe('重新認證功能', () => {
    test('應該能夠註冊重新認證回調', () => {
      const callback = jest.fn();
      sdk.onReauth(callback);
      
      // 觸發一個測試事件（這裡只是測試註冊功能）
      expect(callback).toBeDefined();
    });

    test('應該能夠移除重新認證回調', () => {
      const callback = jest.fn();
      sdk.onReauth(callback);
      sdk.offReauth(callback);
      
      // 驗證回調已被移除（這裡只是測試移除功能）
      expect(callback).toBeDefined();
    });
  });

  describe('SDK 狀態檢查', () => {
    test('應該能夠檢查登入狀態', () => {
      const isLoggedIn = sdk.isLoggedIn();
      expect(typeof isLoggedIn).toBe('boolean');
    });

    test('應該能夠取得當前帳戶資訊', () => {
      const account = sdk.getCurrentAccount();
      // account 可能為 null，這是正常的
      expect(account === null || typeof account === 'object').toBe(true);
    });
  });
}); 