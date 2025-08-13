import { LoginCredentials } from '../../src/types';

/**
 * 測試用設定範例
 * 請複製此檔案為 config.ts 並填入實際的登入資訊
 */
export const testConfig: {
  credentials: LoginCredentials;
} = {
  credentials: {
    personalId: 'YOUR_PERSONAL_ID',      // 身分證號
    password: 'YOUR_PASSWORD',            // 密碼
    certPath: '/path/to/your/cert.p12',  // 憑證路徑
    certPass: 'YOUR_CERT_PASSWORD'       // 憑證密碼
  }
};

/**
 * 測試用股票代碼
 */
export const testSymbols = {
  TSMC: '2330',      // 台積電
  HONHAI: '2317',    // 鴻海
  MEDIATEK: '2454'   // 聯發科
};

/**
 * 測試用日期範圍
 */
export const testDateRanges = {
  recent: {
    from: '2024-01-01',
    to: '2024-01-31'
  },
  historical: {
    from: '2023-01-01',
    to: '2023-12-31'
  }
}; 