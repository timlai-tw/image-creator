# 生圖工作台

本專案是一個可在本機執行的個人影像生成工作台。它不需要登入、不需要後端服務，也不依賴外部 CSS、字型、CDN 或分析追蹤；使用者在自己的瀏覽器中設定 API Key、選擇模型服務、輸入提示詞、加入參考圖片並產生圖片。

> API Key 會以明文儲存在瀏覽器 `localStorage`，適合個人本機工具使用，請不要放在不受信任的瀏覽器環境。

## 功能

- 支援 OpenAI Images API、Azure OpenAI Images API、Gemini API。
- 支援文字生圖與參考圖片加文字生圖。
- 生圖與測試連線失敗時，可展開「詳細資訊」查看 HTTP 狀態、回應內容與 exception stack。
- 提供提示詞範本、風格調色盤與結構化 prompt 組合。
- 支援輸出尺寸、品質、格式、背景、張數、壓縮、審查模式設定。
- 支援 Gemini API 的 aspect ratio 與 image size 設定。
- 參考圖片支援點擊上傳、拖曳上傳與 `Ctrl+V` 貼上。
- 參考圖片會檢查 MIME type、大小、數量限制，並用 SHA-256 去重。
- 最近 36 張圖片保存於 IndexedDB。
- 顯示歷史紀錄張數與容量。
- 支援單張刪除、清除全部、單張下載、批次 ZIP 下載。
- 支援全螢幕 lightbox 預覽。
- 本機靜態前端，可用 Vite 開發、建置與預覽。

## 技術棧

- Vite
- TypeScript
- 原生 DOM API
- CSS
- localStorage
- IndexedDB
- Web Crypto API
- FileReader / Blob / Object URL
- AbortController

## 開始使用

### 安裝

```bash
npm install
```

### 開發模式

```bash
npm run dev
```

啟動後依終端機顯示的本機網址開啟瀏覽器。

### 建置

```bash
npm run build
```

建置結果會輸出到 `dist/`。

### 部署到既有 Azure App Service

專案根目錄提供 `deploy.ps1`，會自動：

1. 確認 Azure subscription 與 App Service 可存取
2. 執行 `npm run build`
3. 封裝 `dist/` 與 Node.js 靜態伺服器
4. 將 App Service 設為執行預先建置的 package
5. 部署到既有 App Service `image`
6. 比對本次 build 的 hashed asset，確認線上版本已更新

執行方式：

```powershell
.\deploy.ps1
```

常用參數：

```powershell
.\deploy.ps1 -SkipBuild
.\deploy.ps1 -KeepZip
.\deploy.ps1 -SubscriptionId 3b303712-1a84-45eb-bfe6-9dc125bf0e6e -ResourceGroup timlai.dev -AppName image
```

`-SkipBuild` 會使用現有的 `dist/`，請只在已確認 build 內容時使用。完整的前置需求、參數、手動部署與問題排查請參閱 [Azure App Service 部署說明](./deploy.md)。

### 預覽建置結果

```bash
npm run preview
```

## Provider 設定

點選右上角「系統設定」後可設定目前使用的 provider。

### OpenAI

- Base URL 預設為 `https://api.openai.com/v1`
- Model 預設為 `gpt-image-2`
- 需填入 OpenAI API Key

文字生圖會呼叫：

```text
POST {openaiBaseUrl}/images/generations
```

有參考圖片時會呼叫：

```text
POST {openaiBaseUrl}/images/edits
```

### Azure OpenAI

- Endpoint URL 需貼上完整 URL，包含 `api-version`
- 支援 API Key 或 AAD Token

### Gemini API

- Endpoint URL 預設為 `https://generativelanguage.googleapis.com/v1beta`
- Model 預設為 `gemini-3-pro-image-preview`
- 需填入 Gemini API Key

文字生圖會呼叫：

```text
POST {geminiApiEndpoint}/models/{geminiApiModel}:generateContent
```

## 快捷鍵

| 快捷鍵 | 功能 |
| --- | --- |
| `Alt+S` | 開啟系統設定 |
| `Ctrl+Enter` | 開始生圖 |
| `Alt+C` | 清空風格 |
| `Escape` | 關閉 modal 或 lightbox |
| `ArrowLeft` / `ArrowRight` | lightbox 上一張 / 下一張 |
| `Ctrl+V` | 貼上參考圖片 |

## 本機資料儲存

### localStorage

| Key | 用途 |
| --- | --- |
| `local-image.settings` | Provider、模型、輸出設定、風格選擇 |
| `local-image.secrets` | OpenAI / Azure / Gemini API Key 或 Token |

### IndexedDB

| 項目 | 值 |
| --- | --- |
| Database | `local-image.history` |
| Object store | `generated-images` |
| 上限 | 最近 36 張 |

## 注意事項

- 本專案不提供後端代理；所有模型請求都由瀏覽器直接送出。
- 官方 API 的 CORS 政策可能影響純前端直連；若遇到 CORS 限制，可改用使用者自行啟動的本機代理或相容本機端點。
- API Key 明文保存在 `localStorage`，僅建議作為個人本機工具使用。
- 錯誤詳細資訊只保留在目前頁面，不會寫入 localStorage、IndexedDB 或伺服器。介面會遮罩目前設定的 API Key 或 Token，但 provider 回應仍可能包含其他敏感資料，分享前請先檢查內容。
- 參考圖片與歷史圖片會占用瀏覽器儲存空間，可在介面中查看容量並清除歷史。

## 專案結構

```text
src/
  main.ts        # UI、事件綁定與生成流程
  providers.ts   # OpenAI / Azure OpenAI / Gemini API adapter
  prompt.ts      # 提示詞範本、風格與結構化 prompt
  storage.ts     # localStorage 與 IndexedDB repository
  types.ts       # 型別定義
  utils.ts       # Blob、下載、格式化等工具
  zip.ts         # 前端 ZIP builder
  styles.css     # 介面樣式
public/
  favicon.svg
```

## License

本專案採用 MIT License 授權。你可以自由使用、複製、修改、合併、發布、散布、再授權或販售本專案的副本；使用時請保留原始授權與版權聲明。

完整授權內容請參閱 [LICENSE](./LICENSE)。
