# Azure App Service 部署說明

本文件說明如何將目前專案重新部署到既有的 Azure App Service。日常部署建議使用專案根目錄的 `deploy.ps1`，腳本會執行建置、封裝、部署與線上版本驗證。

## 部署目標

| 項目 | 值 |
| --- | --- |
| Subscription | `3b303712-1a84-45eb-bfe6-9dc125bf0e6e` |
| Resource Group | `timlai.dev` |
| App Service | `image` |
| Runtime | Linux，Node.js 24 LTS |
| Site URL | `https://image.timlai.dev/` |

此專案是 Vite 靜態前端。`npm run build` 會將前端產物寫入 `dist/`，App Service 再透過 `server.js` 提供靜態檔案。

## 部署方式

目前採用「本機建置、預先建置 package 部署」：

1. 在本機執行 TypeScript 檢查與 Vite production build。
2. 只封裝 `dist/`、`server.js`、`package.json`、`package-lock.json`。
3. 停用 App Service 的 Oryx 遠端建置。
4. 啟用 `WEBSITE_RUN_FROM_PACKAGE=1`。
5. 使用 ZIP deployment 發佈 package。
6. 比對線上 HTML 是否引用本次建置的 JavaScript asset，並確認 asset 可下載。

不要將整個 repository 當作部署包。先前的 Oryx 遠端建置會停在 `Running oryx build...` 並失敗；目前流程刻意在本機完成建置，Azure 只負責執行已驗證的成品。

`WEBSITE_RUN_FROM_PACKAGE=1` 搭配 `az webapp deploy --type zip` 是此 App Service 已實際驗證成功的部署方式。ZIP 會成為站台執行的唯讀 package，而不是在 Azure 端重新建置原始碼。

## 前置需求

部署電腦需要：

- PowerShell 7（本流程已驗證版本）
- Node.js 與 npm
- Azure CLI (`az`)
- 對目標 App Service 具有部署與設定權限的 Azure 帳號

首次使用或登入已過期時執行：

```powershell
az login
```

可先確認指定 subscription 可存取：

```powershell
az account show `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --query "{name:name,id:id}" `
  --output table
```

腳本的每一個 Azure CLI 命令都會明確傳入 `--subscription`，不會修改 Azure CLI 的全域預設 subscription。

## 快速部署

在專案根目錄執行：

```powershell
.\deploy.ps1
```

成功時最後會顯示正式網址與已驗證的 asset 路徑：

```text
Deployment succeeded: https://image.timlai.dev/
Verified asset: /assets/index-xxxxxxxx.js
```

腳本在任一步驟失敗時會停止，不會將失敗誤報為部署成功。

## 腳本執行流程

`deploy.ps1` 依序執行：

1. 確認 `az` 與 `npm` 可用。
2. 確認 Azure CLI 可存取指定 subscription。
3. 確認目標 App Service 存在且狀態為 `Running`。
4. 執行 `npm run build`。
5. 確認部署必要檔案存在，並從 `dist/index.html` 取得本次 build 的 JavaScript asset 路徑。
6. 建立 ZIP package，並檢查 package 內容。
7. 設定 `SCM_DO_BUILD_DURING_DEPLOYMENT=false` 與 `WEBSITE_RUN_FROM_PACKAGE=1`。
8. 重新啟動 App Service，讓部署環境套用設定。
9. 執行同步 ZIP deployment，最長等待 30 分鐘。
10. 驗證網站回傳 HTTP 200、線上 HTML 引用本次 asset，且該 asset 回傳 HTTP 200。
11. 除非指定 `-KeepZip`，否則刪除本機部署 package。

App Service 會依 `package.json` 的 `start` script 執行 `node server.js`。若修改啟動方式，必須同時確認 `package.json`、`server.js` 與部署 package 內容一致。

## 參數

| 參數 | 預設值 | 用途 |
| --- | --- | --- |
| `-SubscriptionId` | `3b303712-1a84-45eb-bfe6-9dc125bf0e6e` | Azure subscription ID |
| `-ResourceGroup` | `timlai.dev` | Resource Group 名稱 |
| `-AppName` | `image` | App Service 名稱 |
| `-SiteUrl` | `https://image.timlai.dev/` | 部署後驗證網址 |
| `-ZipPath` | `deploy.zip` | 暫存 ZIP package 路徑，可用絕對或相對路徑 |
| `-SkipBuild` | 未啟用 | 跳過 `npm run build`，使用現有 `dist/` |
| `-KeepZip` | 未啟用 | 部署結束後保留 ZIP package |

### 使用現有 build

```powershell
.\deploy.ps1 -SkipBuild
```

使用此參數前，應先確認 `dist/` 是預期部署的版本。腳本仍會檢查 `dist/index.html` 與必要檔案，但不會重新執行 TypeScript 或 Vite build。

### 保留部署 package

```powershell
.\deploy.ps1 -KeepZip
```

### 自訂 package 路徑

```powershell
.\deploy.ps1 -ZipPath "$env:TEMP\image-creator.zip" -KeepZip
```

### 覆寫部署目標

覆寫 App Service 時應一併指定正確的驗證網址：

```powershell
.\deploy.ps1 `
  -SubscriptionId 00000000-0000-0000-0000-000000000000 `
  -ResourceGroup example-rg `
  -AppName example-app `
  -SiteUrl https://example-app.azurewebsites.net/
```

## 手動部署

只有在需要診斷腳本問題時，才建議手動執行。以下命令應在專案根目錄執行。

### 1. 建置

```powershell
npm run build
```

### 2. 建立 package

```powershell
if (Test-Path deploy.zip) {
  Remove-Item deploy.zip -Force
}

Compress-Archive `
  -Path ".\dist", ".\server.js", ".\package.json", ".\package-lock.json" `
  -DestinationPath ".\deploy.zip" `
  -CompressionLevel Optimal
```

### 3. 設定 App Service

```powershell
az webapp config appsettings set `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --settings SCM_DO_BUILD_DURING_DEPLOYMENT=false WEBSITE_RUN_FROM_PACKAGE=1 `
  --output none

az webapp restart `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e
```

### 4. 部署 package

```powershell
az webapp deploy `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --src-path ".\deploy.zip" `
  --type zip `
  --clean true `
  --restart true `
  --track-status true `
  --timeout 1800000
```

### 5. 驗證

```powershell
$response = Invoke-WebRequest `
  -Uri "https://image.timlai.dev/" `
  -MaximumRedirection 5 `
  -TimeoutSec 90 `
  -UseBasicParsing

$response.StatusCode
```

HTTP 200 只代表站台可連線。正式部署腳本還會比對 hashed asset 路徑，以確認線上站台是本次 build，而不是舊版本。

## 問題排查

### Azure CLI 尚未登入

常見訊息包含 `Please run 'az login'` 或 account check 失敗。重新登入後再部署：

```powershell
az login
```

### App Service 不是 Running

先查詢目前狀態：

```powershell
az webapp show `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --query "{state:state,host:defaultHostName}" `
  --output table
```

確認沒有進行中的維護或設定變更後，再重新啟動：

```powershell
az webapp restart `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e
```

### ZIP deployment 回傳 502 或逾時

先查詢最近部署狀態，不要立刻同時啟動多筆部署：

```powershell
az webapp log deployment list `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --query "[:5].{id:id,status:status,active:active,start:start_time,end:end_time,message:message}" `
  --output table
```

部署狀態代碼常用值：

| 狀態 | 意義 |
| --- | --- |
| `1` | Building 或處理中 |
| `3` | Failed |
| `4` | Success |

若最新部署已是 `4` 且 `active=true`，可直接進行網站驗證。若為 `3`，再查看該 deployment 的主日誌：

```powershell
az webapp log deployment show `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --deployment-id <deployment-id> `
  --output json
```

部署腳本無論成功或失敗，預設都會清除本機 `deploy.zip`。需要檢查 package 內容時，請使用 `-KeepZip` 重新執行；若不希望再次發佈，可在 Azure deployment 開始前中止命令：

```powershell
.\deploy.ps1 -KeepZip
```

### 網站可開啟但仍是舊版本

確認設定仍使用預先建置 package：

```powershell
az webapp config appsettings list `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --query "[?name=='SCM_DO_BUILD_DURING_DEPLOYMENT' || name=='WEBSITE_RUN_FROM_PACKAGE'].{name:name,value:value}" `
  --output table
```

預期值為：

| name | value |
| --- | --- |
| `SCM_DO_BUILD_DURING_DEPLOYMENT` | `false` |
| `WEBSITE_RUN_FROM_PACKAGE` | `1` |

不要使用 `-SkipBuild`，重新執行完整部署。腳本會以 `dist/index.html` 內的 hashed JavaScript asset 驗證線上版本。

## 回復舊版本

目前沒有 deployment slot 或自動 rollback。為避免影響目前工作目錄中的未提交變更，請在獨立 Git worktree 取出已知可用的 commit，再從該 worktree 執行完整部署：

```powershell
$rollbackPath = Join-Path $env:TEMP "image-creator-rollback"
git worktree add --detach $rollbackPath <commit>

Push-Location $rollbackPath
try {
  npm install
  .\deploy.ps1
} finally {
  Pop-Location
}
```

確認回復版本正常後，再移除暫時 worktree：

```powershell
git worktree remove $rollbackPath
```

不要以 `-SkipBuild` 回復版本，避免部署到殘留的 `dist/`。目標 commit 也必須包含相容的 `deploy.ps1`；若不包含，應以目前腳本部署該 commit 建置出的四個成品項目，而不是改回 Oryx 遠端建置。

## 安全與維護注意事項

- ZIP package 不包含 `.git`、原始碼、`node_modules`、`graphify-out` 或瀏覽器中的 API Key。
- API Key 儲存在使用者瀏覽器的 `localStorage`，不會由部署腳本讀取或上傳。
- `deploy.zip` 預設會在腳本結束時刪除；需要除錯時才使用 `-KeepZip`。
- 修改 build 輸出目錄、`server.js`、啟動命令或 App Service runtime 後，應同步更新 `deploy.ps1` 與本文件。