# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2025-08-03

### Added
- 初始版本發布
- 支援 Masterlink SDK 1.0.1 版本
- 提供簡潔易用的後端 API 封裝
- 支援登入認證功能
- 支援股票即時報價查詢
- 支援股票歷史資料查詢
- 支援股票收盤價查詢
- 支援交易日檢查功能
- 支援自動重新認證機制
- 完整的 TypeScript 型別定義
- 可配置的日誌輸出
- 重新認證事件回調機制

### Features
- `MasterlinkBackendSDK` 主要類別
- `login()` - 登入並取得帳戶資訊
- `getStockQuote()` - 取得股票即時報價
- `getStockHistoricalData()` - 取得股票歷史資料
- `getStockClosePrices()` - 取得股票收盤價
- `isTradingDay()` - 檢查指定日期是否為交易日
- `getNextTradingDay()` - 取得下一個交易日
- `getLastTradingDay()` - 取得上一個交易日
- `checkMultipleTradingDays()` - 批量檢查交易日
- `getTradingDaysInRange()` - 取得日期範圍內的交易日
- `onReauth()` / `offReauth()` - 重新認證事件處理
- `isLoggedIn()` - 檢查登入狀態
- `getCurrentAccount()` - 取得當前帳戶資訊

### Technical Details
- 基於官方 Masterlink SDK 1.0.1 版本封裝
- 提供更簡潔的 API 介面
- 自動處理 token 過期和重新認證
- 支援自定義日誌配置
- 完整的錯誤處理機制 