# 多奇生圖工坊前端分析

分析目標：`https://learn.duotify.com/user/webapps/image-creator/`

分析時間：2026-06-28

## 1. 分析限制與方法

- 目標頁面未登入時會導向 Google OAuth，登入後才可檢視實際前端。
- Google 會封鎖 Playwright 自動化瀏覽器登入；本次改用一般 Chrome 遠端偵錯附加方式登入後分析。
- 實際生圖 API 呼叫採用假 API Key 並攔截 `fetch`，只確認前端送出的 URL、Header、Body 與 UI 狀態，不呼叫外部 OpenAI、Azure 或 Gemini API。
- `app.js` 已混淆與壓縮，分析以可觀察 DOM、網路請求、localStorage、IndexedDB、UI 互動與可讀函式名稱為主。

## 2. 網站存取與部署架構

### 2.1 登入與保護機制

未登入請求：

```text
GET /user/webapps/image-creator/
302 /ExternalLogin?provider=Google&returnUrl=%2Fuser%2Fwebapps%2Fimage-creator%2F
302 https://accounts.google.com/o/oauth2/v2/auth?...redirect_uri=https%3A%2F%2Flearn.duotify.com%2Fsignin-google...
```

推論：

- `learn.duotify.com` 使用伺服器端登入保護。
- 外部登入端點為 `/ExternalLogin`，Google OAuth callback 為 `/signin-google`。
- Duotify 主站公開頁面可觀察到 ASP.NET Core/Razor 特徵，例如 `__RequestVerificationToken`、Bootstrap、jQuery、SignalR 等；本 webapp 本身則是靜態前端應用，掛在受保護路由下。

### 2.2 已登入頁面回應

已登入後 `/user/webapps/image-creator/` 回應：

- `200 text/html`
- `cache-control: max-age=300, private`
- `strict-transport-security: max-age=2592000`
- `x-content-type-options: nosniff`
- `server: cloudflare`
- `cf-cache-status: DYNAMIC`

載入資源：

| 類型 | 路徑 |
| --- | --- |
| HTML | `/user/webapps/image-creator/` |
| CSS | `/user/webapps/image-creator/styles.css` |
| JS | `/user/webapps/image-creator/app.js` |
| Logo | `/user/webapps/image-creator/assets/logo.svg` |
| Favicon | `/user/webapps/image-creator/assets/favicon.svg` |
| Fonts | Google Fonts: `Fraunces`, `Manrope` |
| Analytics | Google Analytics `G-8DQTR5FSKS`、Cloudflare Web Analytics |

## 3. 技術棧判斷

### 3.1 前端

- 靜態 HTML + CSS + JavaScript。
- 未觀察到 React、Vue、Angular、Svelte 等框架 runtime。
- `app.js` 是單一大型、混淆壓縮的原生 JavaScript 應用。
- CSS 使用 CSS custom properties、響應式 media query、自訂元件樣式。
- 字型使用 Google Fonts：`Fraunces` 與 `Manrope`。

### 3.2 瀏覽器 API

應用大量依賴原生瀏覽器能力：

- `fetch`：呼叫 OpenAI、Azure OpenAI、Gemini API。
- `FormData`：處理參考圖片的 image edit / 多圖片上傳。
- `FileReader`：讀取貼上、拖曳、上傳的參考圖片。
- `crypto.subtle.digest('SHA-256')`：參考圖片去重。
- `localStorage`：儲存設定與 API key。
- `indexedDB`：儲存生成圖片歷史。
- `URL.createObjectURL` / data URL：圖片預覽與下載。
- `Clipboard API`：複製提示詞、請求 JSON、cURL。
- `AbortController`、`performance.now()`：請求控制與計時。
- `TextEncoder`、Base64：ChatGPT/Gemini 自動送出 URL 參數與 ZIP 產生。

### 3.3 後端與外部服務

本工具的生圖請求由瀏覽器直接打到使用者設定的外部 API，未觀察到 Duotify 自有後端代理生圖：

- OpenAI Images API
- Azure OpenAI Images API
- Google Generative Language API / Gemini API
- ChatGPT 網頁模式
- Gemini 網頁模式

登入與授權由 Duotify 平台處理；影像生成本身主要是前端直連外部服務。

## 4. 頁面資訊與版本

- 頁面標題：`多奇生圖工坊`
- 語系：`zh-Hant`
- Footer 版本：`v0.1.6`
- Meta description：專業、穩定、可控的 GPT-Image-2、Nano Banana Pro 影像生成工作台，支援風格管理、批次輸出與即時預覽。

## 5. 頁面架構

### 5.1 主要區塊

1. 頂部工具列
   - `系統設定` 按鈕
   - 快捷鍵：`Alt+S`

2. Hero 區
   - Logo
   - 標語：`GPT-Image-2 · OpenAI / Azure OpenAI · Nano Banana Pro`
   - 主標題：`多奇生圖工坊`
   - 操作按鈕：`開始創作`、`靈感推薦`
   - 操作流程卡片

3. 提示詞與風格
   - 主提示詞 textarea
   - 清空、範例填入
   - 參考圖片上傳區
   - 常用提示詞範本
   - 風格調色盤
   - Debug 模式下顯示組合後提示詞、複製提示詞、複製請求 JSON

4. 輸出設定
   - 尺寸
   - 品質
   - 格式
   - 背景
   - 張數
   - 壓縮
   - 審查模式
   - Gemini API 專用比例與解析度欄位

5. 開始生圖
   - `開始生圖` 按鈕
   - 狀態文字
   - 計時器
   - Debug 模式下顯示 cURL 預覽
   - 錯誤訊息
   - 生成結果 gallery
   - 歷史圖片

6. 系統設定 Modal
   - 連線設定
   - 提供者 tabs：OpenAI、Azure OpenAI、Gemini API、ChatGPT、Gemini
   - 測試連線
   - API Key 顯示/隱藏

7. Lightbox
   - 圖片全螢幕預覽
   - 上一張、下一張、關閉
   - 檔名與尺寸資訊

## 6. 狀態與資料儲存

### 6.1 localStorage

觀察到的 localStorage keys：

```text
gpt-image.settings
gpt-image.secrets
```

`gpt-image.settings` 內容範例：

```json
{
  "provider": "openai",
  "openaiBaseUrl": "https://api.openai.com/v1",
  "openaiModel": "gpt-image-2",
  "azureEndpoint": "https://eastus2.api.cognitive.microsoft.com/openai/deployments/gpt-image-1.5/images/generations?api-version=2024-02-01",
  "azureAuthMode": "api-key",
  "userId": "",
  "size": "auto",
  "quality": "medium",
  "count": 1,
  "format": "png",
  "background": "auto",
  "compression": 100,
  "moderation": "auto",
  "geminiBaseUrl": "https://gemini.google.com/app",
  "geminiApiEndpoint": "https://generativelanguage.googleapis.com/v1beta",
  "geminiApiModel": "gemini-3-pro-image-preview",
  "geminiAspectRatio": "1:1",
  "geminiImageSize": "1K",
  "selectedStyles": []
}
```

`gpt-image.secrets`：

```json
{
  "openaiApiKey": "",
  "azureApiKey": "",
  "geminiApiKey": ""
}
```

重要安全觀察：

- API Key / Token 以明文儲存在瀏覽器 localStorage。
- 適合個人工具或受信任瀏覽器環境；若要正式產品化，建議改為後端代理、短期 token 或加密儲存策略。

### 6.2 IndexedDB

觀察到 IndexedDB：

```text
Database: gpt-image.history
Object store: generated-images
Limit: 36
```

用途：

- 保存最近生成圖片歷史。
- Gallery 可顯示「過去生成圖片」。
- 支援單張刪除、清除全部、歷史 lightbox。

### 6.3 Debug 模式

`DEBUG_ENABLED` 由 URL query 參數控制，推論為 `?debug`。

Debug 模式功能：

- 顯示「組合後的提示詞」textarea。
- 可手動編輯最終 prompt；若手動修改，送出時使用此內容。
- 顯示「生圖請求（cURL）」區塊。
- 顯示使用者識別欄位 `userId`，用於審計或濫用追蹤。
- 提供複製提示詞、複製請求 JSON、複製 cURL。

## 7. 提示詞系統

### 7.1 基本流程

使用者輸入自然語言描述後，前端會組成結構化 JSON prompt，而不是直接送原始文字。

一般 OpenAI / Azure prompt 範例：

```json
{
  "主題": "全玻璃展廳展示未來設備，空間極簡、線條俐落",
  "環境": ["未來科技"],
  "光影": [],
  "風格": ["玻璃質感", "移軸效果", "乾淨背景", "極簡構圖"],
  "權重": {
    "主題": 1,
    "環境": 1,
    "光影": 0,
    "風格": 1
  }
}
```

Gemini API prompt 會額外加入：

```json
{
  "AspectRatio": "1:1",
  "Resolution": "1K"
}
```

### 7.2 Prompt 清理

- 會 `trim()`。
- 最大長度：`MAX_PROMPT_CHARS = 32000`。
- 空白 prompt 會阻止送出並顯示錯誤。

### 7.3 常用提示詞範本

目前可見範本：

| 範本 | 內容 |
| --- | --- |
| 晨光咖啡館 | 晨光穿透的石材咖啡館，奶泡紋理與杯緣蒸氣清晰可見，近距離拍攝 |
| 雲端浮島 | 雲海之上懸停著碎片群島與水幕，廣角視野，柔光暈染 |
| 童話氣球遊行 | 童話城市的氣球遊行，小朋友在空中揮手，甜美柔彩 |
| 水彩山嵐湖 | 山嵐繚繞的湖面與松林倒影，水彩暈染層次細膩 |
| 像素霓虹街機 | 8-bit 霓虹遊戲廳走道，雨後水漬倒影，速度感強 |
| 3D 爆炸結構 | 金屬質感智慧手錶剖面展開示意，結構清晰 |
| 電影感追逐 | 未來城市磁浮列車高速穿梭追逐，強烈光影對比 |
| 復古旅行海報 | 復古旅行海報，手繪字體與色塊構成，復古紙張紋理 |
| 玻璃未來展廳 | 全玻璃展廳展示科技裝置，空間極簡、線條精準 |
| 陶瓷茶具特寫 | 手作陶瓷茶杯特寫，光澤質感與手作紋理清晰 |
| 布料質感時裝 | 層疊布料的時裝造型，材質細節明顯，背景純色 |
| 紙雕城市模型 | 紙雕街區模型，幾何建築層次分明，光影細緻 |

範本內部支援變數替換，例如 `{{techDisplay}}`、`{{lineAdj}}` 這類變數會從預設詞庫隨機挑選，讓「靈感推薦」或套用範本時有變化。

### 7.4 風格調色盤

可見分類：

| 分類 | 標籤 |
| --- | --- |
| 畫風 | 寫實、插畫、繪本、水彩、像素風、3D、電影感 |
| 情緒 | 溫暖、夢幻、活力、安靜、可愛 |
| 光線 | 柔和光、棚拍、黃金時刻、霓虹、高對比 |
| 色彩 | 粉彩、繽紛、低彩度、單色、乾淨 |
| 構圖 | 廣角、特寫、極簡、平面、史詩、概念藝術 |
| 主題 | 賽博朋克、奇幻、自然、未來感、復古 |
| 材質 | 玻璃感、金屬感、紙質感、布料感、陶瓷感 |
| 鏡頭 | 微距、移軸、散景、長焦、魚眼 |

邏輯：

- 每個標籤有內部 `id`、顯示名稱與提示詞片段。
- 選取標籤後存入 `selectedStyles`。
- `collectStyleBuckets()` 會依分類聚合成「環境 / 光影 / 風格」等 prompt bucket。
- `清空風格` 會清除所有已選風格。
- 套用範本時會同步替換主 prompt 與預設風格組合。

## 8. 參考圖片邏輯

### 8.1 支援方式

支援：

- 點擊上傳。
- 拖曳圖片到上傳區。
- `Ctrl+V` 貼上剪貼簿圖片。

限制：

- 僅支援 PNG / JPEG。
- OpenAI：最多 16 張，單張上限 50 MB。
- Azure OpenAI：最多 16 張，單張上限 50 MB。
- Gemini API：最多 14 張。
- ChatGPT / Gemini 網頁模式不支援本頁參考圖片上傳，只會把 prompt 送到外部頁面。

### 8.2 去重與生命週期

- 上傳後會建立參考圖片物件，包含檔案、mime、大小、hash、object URL。
- 透過 SHA-256 計算 hash，用於重複圖片判斷。
- 移除圖片時會 revoke object URL。
- UI 顯示目前圖片數量、檔名、大小與刪除按鈕。

### 8.3 API 請求差異

- OpenAI / Azure 有參考圖片時會改用 image edit 流程與 `FormData`。
- Gemini API 會把圖片轉成 inline image parts，放進 `contents[].parts[]`。
- Azure 若使用舊版 API version，參考圖片情境會升級到 reference 支援版本。

## 9. 輸出設定邏輯

### 9.1 尺寸

可見選項：

- `1024x1024`
- `1024x1536`
- `1536x1024`
- `2048x2048`
- `2048x1152`
- `3840x2160`
- `2160x3840`
- `auto`

尺寸選項會依 provider / model 動態調整；例如 GPT-Image-2 與相容 Azure endpoint 會保留較多尺寸選項。

### 9.2 品質

- `low`
- `medium`
- `high`
- `auto`

預設：`medium`

### 9.3 格式

- `png`
- `jpeg`
- `webp`

邏輯：

- Azure 目前 UI 提示僅支援 PNG / JPEG。
- `compression` 只有 JPEG / WebP 生效。
- PNG 時壓縮 slider disabled，提示「PNG 格式不會使用壓縮參數」。

### 9.4 背景

- `auto`
- `opaque`
- `transparent`

### 9.5 張數

- Range：1 到 10。
- OpenAI / Azure request body 以 `n` 表示。
- Gemini API 本身無 `n` 欄位，前端會依張數需求進行多次生成流程。

### 9.6 審查模式

- `auto`
- `low`

## 10. Provider 設定與請求格式

### 10.1 OpenAI

設定欄位：

- Base URL：預設 `https://api.openai.com/v1`
- Model：預設 `gpt-image-2`
- API Key

Model 快捷選項：

- `gpt-image-2`
- `gpt-image-1.5`
- `gpt-image-1`
- `gpt-image-1-mini`

實際請求範例：

```http
POST https://api.openai.com/v1/images/generations
Content-Type: application/json
Authorization: Bearer <OPENAI_API_KEY>
```

Body：

```json
{
  "prompt": "{...結構化 JSON prompt...}",
  "size": "auto",
  "quality": "medium",
  "n": 1,
  "background": "auto",
  "output_format": "png",
  "moderation": "auto",
  "model": "gpt-image-2"
}
```

參考圖片情境：

- 改用 `/images/edits`。
- 使用 `FormData`。
- 圖片欄位依圖片數量使用 `image` 或 `image[]`。

### 10.2 Azure OpenAI

設定欄位：

- Endpoint URL：預設 `https://eastus2.api.cognitive.microsoft.com/openai/deployments/gpt-image-1.5/images/generations?api-version=2024-02-01`
- 驗證方式：API Key / AAD Token
- API Key / Token

API Key 模式請求：

```http
POST https://eastus2.api.cognitive.microsoft.com/openai/deployments/gpt-image-1.5/images/generations?api-version=2024-02-01
Content-Type: application/json
api-key: <AZURE_API_KEY>
```

Body：

```json
{
  "prompt": "{...結構化 JSON prompt...}",
  "size": "auto",
  "quality": "medium",
  "n": 1,
  "background": "auto",
  "output_format": "png",
  "moderation": "auto"
}
```

AAD Token 模式推論：

```http
Authorization: Bearer <AAD_TOKEN>
```

其他邏輯：

- Endpoint 必須包含 `api-version`。
- 內部有 Azure endpoint 正規化與 Azure OpenAI v1 / deployment endpoint 轉換邏輯。
- 參考圖片時會改用 edit endpoint / FormData，並升級 API version 到支援參考圖片的版本。

### 10.3 Gemini API

設定欄位：

- Endpoint URL：預設 `https://generativelanguage.googleapis.com/v1beta`
- Model：預設 `gemini-3-pro-image-preview`
- Gemini API Key
- 畫面比例
- 解析度

Model 快捷選項：

- `gemini-3-pro-image-preview`
- `gemini-3.1-flash-image-preview`

畫面比例：

- `1:1`
- `2:3`
- `3:2`
- `3:4`
- `4:3`
- `4:5`
- `5:4`
- `9:16`
- `16:9`
- `21:9`

解析度：

- `1K`
- `2K`
- `4K`

實際請求：

```http
POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent
Content-Type: application/json
x-goog-api-key: <GEMINI_API_KEY>
```

Body：

```json
{
  "contents": [
    {
      "role": "user",
      "parts": [
        {
          "text": "{...結構化 JSON prompt，含 AspectRatio 與 Resolution...}"
        }
      ]
    }
  ],
  "generationConfig": {
    "responseModalities": ["IMAGE"],
    "imageConfig": {
      "aspectRatio": "1:1",
      "imageSize": "1K"
    }
  }
}
```

回應解析：

- 解析 `candidates[].content.parts[]`。
- 從 `inlineData` / `inline_data` 取得 mime type 與 base64 image data。

### 10.4 ChatGPT 網頁模式

此模式不呼叫 API。

按下「開始生圖」後開新視窗：

```text
https://chatgpt.com/images#autoSubmit=true&pasteImage=true&tool=image&prompt=<base64url>
```

邏輯：

- prompt 以 UTF-8 Base64 編碼後放在 URL hash。
- 依賴 Chrome 擴充功能「ChatGPT 萬能工具箱」協助貼上 prompt 並自動送出。
- UI 狀態顯示「已送往 ChatGPT」。

### 10.5 Gemini 網頁模式

此模式不呼叫 API。

按下「開始生圖」後開新視窗：

```text
https://gemini.google.com/app#autoSubmit=true&pasteImage=true&tool=image&prompt=<base64url>
```

邏輯：

- prompt 以 UTF-8 Base64 編碼後放在 URL hash。
- 依賴 Chrome 擴充功能「ChatGPT 萬能工具箱」協助貼上 prompt 並自動送出。
- UI 狀態顯示「已送往 Gemini」。

## 11. 生圖流程

整體流程：

1. 使用者輸入描述或套用範本。
2. 選擇風格標籤。
3. 前端組合結構化 prompt。
4. 使用者調整輸出設定。
5. 按下「開始生圖」或 `Ctrl+Enter`。
6. 前端依 provider 檢查 API Key / Endpoint / Prompt。
7. 設定 busy 狀態、啟動 timer、清除前次錯誤。
8. 建立 request endpoint、headers、payload。
9. 呼叫 `fetch` 或開啟 ChatGPT/Gemini URL。
10. 解析圖片結果。
11. 建立 gallery card、下載按鈕、lightbox metadata。
12. 寫入 IndexedDB 歷史。
13. 更新結果摘要、計時、狀態。

### 11.1 狀態文字

常見狀態：

- `等待輸入`
- `生成中`
- `完成`
- `發生錯誤`
- `已送往 ChatGPT`
- `已送往 Gemini`

### 11.2 結果 Gallery

生成成功後：

- 每張圖片顯示縮圖。
- 圖片可點擊開啟 lightbox。
- 每張有下載按鈕。
- 多張圖片可批次下載 ZIP。
- 顯示生成摘要：
  - 產出張數
  - 耗時
  - request id（程式內有支援，但目前 `SHOW_REQUEST_ID` 為 false）
  - 最近歷史圖片

### 11.3 圖片下載

單張下載：

- data URL / object URL 透過 `<a download>` 下載。
- 檔名包含時間戳與序號。

多張下載：

- 前端自行實作 ZIP 封裝。
- 內含 CRC32、DOS timestamp、central directory 等 ZIP 結構建立邏輯。
- 未觀察到 JSZip 等第三方套件。

## 12. 測試連線

系統設定內有「測試連線」。

推論流程：

1. 取目前 provider 設定。
2. 選一個非 `auto` 的尺寸。
3. 從提示詞範本隨機挑選測試 prompt。
4. 發出一次測試生圖請求。
5. 成功時顯示 overlay 與測試圖片。
6. 失敗時顯示 overlay 錯誤訊息。

ChatGPT / Gemini 網頁模式不適合用 API 測試連線，會以外部自動送出邏輯處理。

## 13. 快捷鍵與互動

觀察到：

- `Alt+S`：開啟系統設定。
- `Ctrl+Enter`：開始生圖。
- `Alt+C`：清空風格。
- `Ctrl+V`：貼上圖片。
- 拖曳圖片到上傳區可加入參考圖片。
- Gallery 圖片點擊可開啟 lightbox。
- Lightbox 支援上一張、下一張、關閉。

## 14. 錯誤處理與驗證

前端包含下列驗證與錯誤處理：

- Prompt 空白時阻止送出。
- 生成中避免重複送出。
- provider 需要 API Key / Token 時會檢查是否填入。
- Endpoint URL 會 trim 與正規化。
- Gemini Base URL 必須以 `https://gemini.google.com/` 開頭；空白使用預設值。
- 圖片格式僅允許 PNG / JPEG。
- 圖片數量與大小超限會拒絕並顯示提示。
- 重複圖片會被跳過。
- `fetch` 非 2xx 或回應內無圖片時顯示錯誤。
- Gemini API 若回應沒有 image parts，會顯示「沒有取得圖片結果，請嘗試其他提示詞。」

## 15. 視覺與 UI 設計

### 15.1 設計風格

- 淺色背景搭配抽象漸層 shape。
- 卡片式 panel，圓角大、陰影柔和。
- 主色偏深藍，輔色青綠與金色。
- 整體定位為專業工作台，而非聊天介面。

### 15.2 CSS 結構

主要 class：

- `app`
- `topbar`
- `hero`
- `panel`
- `grid`
- `field`
- `chip`
- `tag`
- `modal`
- `segmented`
- `gallery`
- `lightbox`
- `reference-upload`
- `debug-only`

CSS 使用：

- CSS variables 管理色彩、陰影、圓角。
- Grid / Flex 排版。
- RWD media query。
- 自訂 dropdown、segmented tabs、range、radio、modal、lightbox、gallery。

## 16. 復刻時需實作的核心模組

建議拆成下列模組：

| 模組 | 責任 |
| --- | --- |
| Auth Gate | 若不復刻 Duotify 平台，至少需處理未登入/可用狀態；原站由伺服器保護路由 |
| Settings Store | localStorage 讀寫 provider、endpoint、model、output settings、selected styles、secrets |
| Prompt Builder | 範本變數替換、風格 bucket、結構化 prompt、debug prompt override |
| Template Engine | 12 個範本、隨機變數、靈感推薦 |
| Style Palette | 8 類風格、多選、清空、套用範本預設風格 |
| Reference Images | 上傳、拖曳、貼上、格式驗證、數量/大小限制、去重、預覽、移除 |
| Provider Adapter | OpenAI、Azure OpenAI、Gemini API、ChatGPT URL、Gemini URL |
| Request Preview | cURL 與 JSON request preview，debug 模式顯示 |
| Generation Controller | 驗證、busy 狀態、timer、fetch、錯誤處理、結果解析 |
| Gallery | 圖片卡片、下載、lightbox、metadata |
| History Store | IndexedDB 保存最近 36 張生成結果 |
| ZIP Builder | 批次下載圖片 |
| Keyboard / UX | Alt+S、Ctrl+Enter、Alt+C、paste、drag/drop、modal/lightbox 操作 |

## 17. 重要復刻決策

1. 是否保留「前端直接存 API Key 到 localStorage」
   - 若只是個人工具，可照原站。
   - 若要上線給多人使用，建議改為後端代理與安全金鑰管理。

2. 是否保留 ChatGPT / Gemini 網頁自動送出模式
   - 原站依賴外部 Chrome 擴充功能。
   - 若不復刻擴充功能，只能開啟帶 prompt hash 的外部 URL，無法保證自動貼上與送出。

3. 是否需要 Debug 模式
   - 原站大量進階功能藏在 `?debug`。
   - 規格階段建議明確定義 debug / normal mode 差異。

4. 是否支援參考圖片
   - 原站此部分邏輯相對完整，包含去重、限制、不同 provider payload 差異。
   - 若 MVP，可先支援文字生圖，再加入 image edit / inline image。

5. 是否要復刻 IndexedDB 歷史
   - 原站會保存最近 36 張圖片。
   - 若使用者圖片可能敏感，需提供清除、隱私說明與容量限制。

## 18. 待確認項目

- 真實 OpenAI / Azure / Gemini API 錯誤訊息格式未用有效 key 完整驗證。
- ChatGPT / Gemini 自動送出需搭配「ChatGPT 萬能工具箱」擴充功能，未分析擴充功能內部邏輯。
- `app.js` 已混淆，部分內部常數只能由 UI 與行為推論。
- Duotify 平台登入後端與課程權限規則未納入復刻範圍。
