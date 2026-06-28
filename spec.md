# 本機生圖工作台開發計畫

## 1. 目標

建立一個可在本機執行的個人用影像生成工作台，不需要登入、不需要雲端部署、不依賴任何平台端授權或後端服務。使用者在自己的瀏覽器中設定 API Key、選擇模型服務、輸入提示詞、上傳參考圖片並產生圖片。

本計畫中的「不依賴外部環境」定義為：應用程式本體可完全本機啟動，所有 HTML、CSS、JavaScript、圖示、字型與資料儲存皆在本機完成；影像生成模型端點由使用者自行設定，可使用官方 API、相容 API、Azure OpenAI、Gemini API，或本機相容端點。

## 2. 範圍

### 2.1 必做

- 無登入機制，開啟本機頁面即可使用。
- 靜態前端應用，可用本機檔案或本機開發伺服器執行。
- 不引用外部 CSS、字型、分析追蹤、CDN 或平台資源。
- API Key / Token 直接儲存在 `localStorage`，符合個人使用情境。
- 支援 OpenAI Images API。
- 支援 Azure OpenAI Images API。
- 支援 Gemini API。
- 支援文字生圖。
- 支援參考圖片加文字生圖。
- 支援提示詞範本、風格調色盤、輸出設定、測試連線。
- 支援最近 36 張圖片歷史紀錄。
- 支援顯示歷史資料所佔容量。
- 支援清除全部歷史與單張刪除。
- 支援圖片下載、批次 ZIP 下載、全螢幕預覽。

### 2.2 不做

- 不做任何登入、會員、課程權限或遠端授權。
- 不做 ChatGPT 網頁自動送出模式。
- 不做 Gemini 網頁自動送出模式。
- 不依賴任何瀏覽器擴充功能。
- 不做 Debug 模式、cURL 預覽、請求 JSON 預覽或使用者識別欄位。
- 不做雲端資料同步。
- 不做後端代理與伺服器端金鑰保存。

## 3. 建議技術棧

### 3.1 前端

- Vite
- TypeScript
- 原生 DOM 或輕量狀態模組
- CSS Modules 或單一 `styles.css`
- IndexedDB 原生 API，封裝成 repository
- Web Crypto API
- FileReader / Blob / Object URL
- AbortController

### 3.2 本機執行方式

開發：

```bash
npm install
npm run dev
```

建置：

```bash
npm run build
npm run preview
```

交付：

- `dist/` 內包含完整靜態檔案。
- 不需要雲端部署。
- 若 API CORS 允許，可直接用本機靜態伺服器使用。
- 若使用者要接本機模型，可把 Base URL 設為 `http://localhost:<port>/...` 或相容端點。

## 4. 應用資訊

建議名稱：

- 頁面標題：`生圖工作台`
- Hero 標題：`生圖工作台`
- 副標：`專為個人使用設計的影像生成工作台，支援文字、風格、參考圖片與歷史管理。`

禁止事項：

- UI、metadata、文件、變數命名、圖片替代文字不得出現原平台品牌名稱或相關字詞。
- 不保留原站分析頁面中的品牌標題、頁尾與課程連結。

## 5. 系統架構

```text
Browser
  ├─ UI Layer
  │   ├─ PromptPanel
  │   ├─ StylePalette
  │   ├─ OutputSettings
  │   ├─ ProviderSettingsModal
  │   ├─ ReferenceImagePicker
  │   ├─ GenerationPanel
  │   ├─ Gallery
  │   └─ Lightbox
  ├─ State Layer
  │   ├─ settingsStore(localStorage)
  │   ├─ secretsStore(localStorage)
  │   ├─ referenceImageStore(memory)
  │   └─ historyStore(IndexedDB)
  ├─ Domain Layer
  │   ├─ promptBuilder
  │   ├─ templateEngine
  │   ├─ styleMapper
  │   ├─ outputNormalizer
  │   ├─ providerAdapters
  │   ├─ imageResultParser
  │   └─ zipBuilder
  └─ External or Local Model Endpoints
      ├─ OpenAI-compatible Images API
      ├─ Azure OpenAI Images API
      └─ Gemini API
```

## 6. 資料儲存設計

### 6.1 localStorage

Key：`local-image.settings`

```ts
interface AppSettings {
  provider: 'openai' | 'azure' | 'gemini-api';
  openaiBaseUrl: string;
  openaiModel: string;
  azureEndpoint: string;
  azureAuthMode: 'api-key' | 'aad-token';
  geminiApiEndpoint: string;
  geminiApiModel: string;
  geminiAspectRatio: string;
  geminiImageSize: string;
  size: string;
  quality: 'low' | 'medium' | 'high' | 'auto';
  count: number;
  format: 'png' | 'jpeg' | 'webp';
  background: 'auto' | 'opaque' | 'transparent';
  compression: number;
  moderation: 'auto' | 'low';
  selectedStyles: string[];
}
```

Key：`local-image.secrets`

```ts
interface Secrets {
  openaiApiKey: string;
  azureApiKey: string;
  geminiApiKey: string;
}
```

### 6.2 IndexedDB

Database：`local-image.history`

Object store：`generated-images`

上限：36 筆

```ts
interface GeneratedImageHistoryEntry {
  id: string;
  createdAt: number;
  provider: 'openai' | 'azure' | 'gemini-api';
  prompt: string;
  model?: string;
  mimeType: string;
  fileName: string;
  width?: number;
  height?: number;
  sizeBytes: number;
  blob: Blob;
}
```

容量顯示：

- 讀取全部 history entry。
- 累加 `sizeBytes`。
- 顯示為 B / KB / MB / GB。
- 結果摘要區顯示「歷史紀錄：N / 36 張，占用 X MB」。

## 7. 功能規格

### 7.1 系統設定

提供三個 provider：

1. OpenAI
2. Azure OpenAI
3. Gemini API

OpenAI 設定：

- Base URL，預設 `https://api.openai.com/v1`
- Model，預設 `gpt-image-2`
- API Key
- Model 快捷按鈕：`gpt-image-2`、`gpt-image-1.5`、`gpt-image-1`、`gpt-image-1-mini`

Azure OpenAI 設定：

- Endpoint URL
- 驗證方式：API Key / AAD Token
- API Key / Token
- Endpoint 必須允許使用者貼完整 URL，包含 `api-version`

Gemini API 設定：

- Endpoint URL，預設 `https://generativelanguage.googleapis.com/v1beta`
- Model，預設 `gemini-3-pro-image-preview`
- API Key
- Model 快捷按鈕：`gemini-3-pro-image-preview`、`gemini-3.1-flash-image-preview`

共通功能：

- API Key 顯示 / 隱藏。
- 設定即時保存到 localStorage。
- 測試連線按鈕。

### 7.2 提示詞輸入

- 主 textarea。
- Placeholder：`描述你想要的畫面，例如：一隻穿著雨衣的柯基在雨中跳舞`
- 清空按鈕。
- 範例填入按鈕。
- 空白 prompt 禁止送出。
- prompt 最大長度 32000 字元。

### 7.3 提示詞範本

保留 12 個範本：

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

範本行為：

- 點擊範本會填入主 prompt。
- 同步套用範本預設風格。
- 靈感推薦會隨機選一個範本。
- 範本可包含變數，套用時從詞庫隨機替換。

### 7.4 風格調色盤

分類與標籤：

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

行為：

- 支援多選。
- 點擊已選標籤可取消。
- 清空風格按鈕移除全部。
- 選取狀態保存到 localStorage。
- promptBuilder 依分類輸出結構化 prompt。

### 7.5 結構化 Prompt

OpenAI / Azure 格式：

```json
{
  "主題": "使用者描述",
  "環境": [],
  "光影": [],
  "風格": [],
  "權重": {
    "主題": 1,
    "環境": 0,
    "光影": 0,
    "風格": 0
  }
}
```

Gemini API 額外加入：

```json
{
  "AspectRatio": "1:1",
  "Resolution": "1K"
}
```

### 7.6 參考圖片

支援：

- 點擊上傳。
- 拖曳上傳。
- `Ctrl+V` 貼上圖片。

限制：

- MIME type：`image/png`、`image/jpeg`、`image/jpg`
- OpenAI：最多 16 張，單張 50 MB。
- Azure OpenAI：最多 16 張，單張 50 MB。
- Gemini API：最多 14 張。

處理流程：

1. 讀取 File。
2. 檢查 MIME type。
3. 檢查大小。
4. 檢查數量。
5. 使用 SHA-256 產生 hash。
6. 若 hash 重複則跳過。
7. 建立 object URL 預覽。
8. 顯示檔名、大小、移除按鈕。
9. 切換 provider 時重新套用限制，必要時移除超出限制的圖片並提示。

### 7.7 輸出設定

尺寸：

- `1024x1024`
- `1024x1536`
- `1536x1024`
- `2048x2048`
- `2048x1152`
- `3840x2160`
- `2160x3840`
- `auto`

品質：

- `low`
- `medium`
- `high`
- `auto`

格式：

- `png`
- `jpeg`
- `webp`

背景：

- `auto`
- `opaque`
- `transparent`

張數：

- 1 到 10。

壓縮：

- 0 到 100。
- 僅 JPEG / WebP 啟用。

審查模式：

- `auto`
- `low`

Gemini API 額外設定：

- Aspect ratio：`1:1`、`2:3`、`3:2`、`3:4`、`4:3`、`4:5`、`5:4`、`9:16`、`16:9`、`21:9`
- Image size：`1K`、`2K`、`4K`

### 7.8 生圖流程

1. 使用者按下「開始生圖」或 `Ctrl+Enter`。
2. 驗證 prompt。
3. 驗證 provider 必填設定。
4. 驗證參考圖片限制。
5. 設定 busy 狀態。
6. 啟動 timer。
7. 建立 payload。
8. 呼叫 provider adapter。
9. 解析回應圖片。
10. 建立 gallery card。
11. 寫入 IndexedDB。
12. 更新歷史容量。
13. 顯示完成狀態。

狀態文字：

- `等待輸入`
- `生成中`
- `完成`
- `發生錯誤`

### 7.9 Provider Adapter

#### OpenAI

文字生圖：

```http
POST {openaiBaseUrl}/images/generations
Authorization: Bearer <key>
Content-Type: application/json
```

有參考圖：

```http
POST {openaiBaseUrl}/images/edits
Authorization: Bearer <key>
```

使用 `FormData`，欄位包含：

- `model`
- `prompt`
- `size`
- `quality`
- `n`
- `background`
- `output_format`
- `moderation`
- `image` 或 `image[]`

#### Azure OpenAI

文字生圖：

```http
POST {azureEndpoint}
api-key: <key>
Content-Type: application/json
```

AAD Token：

```http
Authorization: Bearer <token>
```

有參考圖：

- 使用 `FormData`。
- 若 endpoint API version 不支援參考圖，需正規化或提示使用者更換版本。

#### Gemini API

文字生圖：

```http
POST {geminiApiEndpoint}/models/{geminiApiModel}:generateContent
x-goog-api-key: <key>
Content-Type: application/json
```

有參考圖：

- 在 `contents[0].parts` 中加入 inline image。
- 圖片 part 格式包含 `mimeType` 與 base64 data。

回應解析：

- OpenAI / Azure：讀取 `data[].b64_json` 或相容回應。
- Gemini API：讀取 `candidates[].content.parts[].inlineData` 或 `inline_data`。

### 7.10 測試連線

行為：

- 使用目前 provider 設定發出一張測試圖請求。
- 使用固定簡短測試 prompt。
- 成功顯示測試圖。
- 失敗顯示錯誤訊息。
- 測試結果不寫入正式歷史，除非使用者選擇保存。

### 7.11 Gallery 與 Lightbox

Gallery：

- 顯示最新生成圖片。
- 每張卡片顯示縮圖、尺寸、檔案大小、下載按鈕。
- 點縮圖開啟 lightbox。

Lightbox：

- 大圖預覽。
- 上一張 / 下一張。
- 關閉。
- 顯示檔名、尺寸、大小。

### 7.12 歷史紀錄

功能：

- 保存最近 36 張。
- 超過 36 張時移除最舊資料。
- 顯示目前張數與容量。
- 單張刪除。
- 清除全部。
- 歷史縮圖可開啟 lightbox。

容量計算：

- 每次新增、刪除、初始化時重新計算。
- 若 Blob size 不可用，使用 data length 估算。

### 7.13 下載

單張下載：

- 使用 `<a download>`。
- 檔名格式：`YYYYMMDD_HHmmss_generated_image_<index>.<ext>`

批次下載：

- 前端產生 ZIP。
- 不依賴外部套件時需實作 ZIP builder。
- 可選方案：若允許打包時引入本機 npm dependency，可使用 JSZip 並 bundle 進 dist。

## 8. UI 規劃

### 8.1 頁面區塊

1. Topbar
   - 系統設定

2. Hero
   - 標題
   - 副標
   - 開始創作
   - 靈感推薦
   - 操作流程

3. Prompt Panel
   - 描述輸入
   - 清空 / 範例填入
   - 參考圖片
   - 範本
   - 風格調色盤

4. Output Panel
   - 尺寸
   - 品質
   - 格式
   - 背景
   - 張數
   - 壓縮
   - 審查模式
   - Gemini API 專用設定

5. Generate Panel
   - 開始生圖
   - 狀態
   - timer
   - 錯誤訊息
   - 結果摘要
   - Gallery
   - 歷史紀錄

6. Settings Modal
   - Provider tabs
   - API 設定
   - 測試連線

7. Lightbox

### 8.2 視覺方向

- 不複製原品牌識別。
- 保留工作台式資訊架構。
- 使用本機系統字型，不引用 Google Fonts。
- 配色建議：深藍、青綠、暖橘作為中性專業風格。
- RWD：桌機雙欄，平板單欄，手機簡化間距。

## 9. 快捷鍵

- `Alt+S`：開啟系統設定。
- `Ctrl+Enter`：開始生圖。
- `Alt+C`：清空風格。
- `Escape`：關閉 modal 或 lightbox。
- `ArrowLeft` / `ArrowRight`：lightbox 上一張 / 下一張。
- `Ctrl+V`：貼上參考圖片。

## 10. 錯誤處理

必須處理：

- Prompt 空白。
- API Key 空白。
- Endpoint URL 格式錯誤。
- Provider 不支援目前選項。
- 圖片 MIME type 不支援。
- 圖片大小超限。
- 圖片數量超限。
- 圖片重複。
- CORS 錯誤。
- Network error。
- 非 2xx 回應。
- 回應 JSON 格式錯誤。
- 回應中沒有圖片。
- IndexedDB 不可用或寫入失敗。
- localStorage 不可用或配額不足。

錯誤訊息原則：

- 使用人可理解的中文。
- 保留必要技術細節，例如 status code、provider error message。
- 不吞錯，不顯示假成功。

## 11. 開發階段

### Phase 1：專案骨架

目標：

- 建立 Vite + TypeScript 專案。
- 建立基本 layout。
- 建立設定、狀態、型別與本機 build 流程。

交付：

- `npm run dev`
- `npm run build`
- 初始 UI 可開啟。

驗收：

- 無外部字型、CDN、追蹤碼。
- 開啟頁面不需要登入。

### Phase 2：Prompt 與風格系統

目標：

- 實作提示詞輸入。
- 實作 12 個範本。
- 實作範本變數替換。
- 實作 8 類風格調色盤。
- 實作結構化 prompt builder。

驗收：

- 套用範本會填入 prompt 並選取預設風格。
- 靈感推薦會隨機套用範本。
- 風格選擇會影響最終 request prompt。

### Phase 3：設定與 Provider Adapter

目標：

- 實作設定 modal。
- 實作 localStorage settings / secrets。
- 實作 OpenAI、Azure OpenAI、Gemini API adapter。
- 實作測試連線。

驗收：

- 重整頁面後設定仍保留。
- 使用假 fetch 測試可確認 URL、headers、body 正確。
- API Key 可顯示 / 隱藏。

### Phase 4：參考圖片

目標：

- 實作上傳、拖曳、貼上。
- 實作 MIME / 大小 / 數量限制。
- 實作 SHA-256 去重。
- 實作 OpenAI / Azure FormData。
- 實作 Gemini inline image。

驗收：

- 支援多張圖片預覽與移除。
- 重複圖片不會加入。
- 不同 provider 套用不同限制。

### Phase 5：生成流程與結果顯示

目標：

- 實作完整生成流程。
- 實作 busy、timer、錯誤顯示。
- 實作回應解析。
- 實作 gallery 與 lightbox。

驗收：

- 使用 mock response 可產生圖片卡片。
- 失敗 response 顯示錯誤。
- 生成中不可重複送出。

### Phase 6：歷史與下載

目標：

- 實作 IndexedDB history。
- 保存最近 36 張。
- 顯示容量。
- 實作單張下載與 ZIP 下載。
- 實作清除全部。

驗收：

- 重整頁面後歷史仍存在。
- 超過 36 張會刪除最舊資料。
- 容量顯示正確更新。
- 清除全部後 IndexedDB 清空。

### Phase 7：收斂與測試

目標：

- RWD 修正。
- 可用性與鍵盤操作。
- 錯誤訊息補齊。
- 打包驗證。

驗收：

- 桌機、平板、手機寬度可用。
- `npm run build` 成功。
- 無未處理 Promise rejection。
- 核心流程有測試覆蓋。

## 12. 測試計畫

### 12.1 單元測試

- promptBuilder
- templateEngine
- styleMapper
- outputNormalizer
- providerAdapters
- responseParsers
- historyStore
- zipBuilder
- sizeFormatter

### 12.2 整合測試

- 設定保存與讀取。
- OpenAI 文字生圖 request 組裝。
- Azure 文字生圖 request 組裝。
- Gemini API 文字生圖 request 組裝。
- 參考圖片 request 組裝。
- mock 成功 response 產生 gallery。
- mock 失敗 response 顯示錯誤。
- IndexedDB 36 張限制。

### 12.3 UI 測試

- 開啟設定。
- 切換 provider。
- 選擇範本。
- 切換風格。
- 上傳 / 移除圖片。
- 開始生圖。
- 開啟 lightbox。
- 刪除歷史。

## 13. 驗收標準

- 應用本體可在本機啟動，不需要登入。
- 建置後不依賴外部靜態資源。
- UI 不包含禁用品牌字詞。
- 支援 OpenAI、Azure OpenAI、Gemini API。
- 支援文字生圖與參考圖片生圖。
- API Key 儲存在 localStorage。
- 不包含 ChatGPT / Gemini 網頁自動送出功能。
- 不包含 Debug 模式。
- 最近 36 張歷史可保存、顯示容量、刪除與清除。
- 圖片可單張下載與批次 ZIP 下載。
- 錯誤狀態清楚可見。

## 14. 風險與注意事項

- 官方 API 的 CORS 政策可能影響純前端直連；若遇到 CORS 限制，需改用使用者自行啟動的本機代理或相容本機端點。
- API Key 明文存 localStorage 僅適合個人本機使用。
- 大量圖片歷史可能造成 IndexedDB 容量壓力，需提供容量顯示與清除功能。
- 參考圖片多張上傳會增加記憶體使用量，需在移除時 revoke object URL。
- ZIP 產生大量圖片時可能造成主執行緒卡頓，必要時可改用 Web Worker。
- 不使用外部字型與 CDN 時，視覺需以系統字型與本機資源重新設計。
