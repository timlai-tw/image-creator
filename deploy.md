# 部署說明

本專案目前部署到既有的 Azure App Service：

- Subscription: `3b303712-1a84-45eb-bfe6-9dc125bf0e6e`
- Resource Group: `timlai.dev`
- App Service: `image`
- Site URL: `https://image.timlai.dev/`

---

## 一般重新部署流程

每次修改程式後，重新部署建議照以下步驟：

1. 確認已登入 Azure CLI
2. 切換到正確的 subscription
3. 執行前端 build
4. 打包專案原始碼為 zip
5. 部署到既有 App Service
6. 驗證網站是否可正常開啟

---

## 最簡單做法：直接使用 deploy.ps1

專案根目錄已提供 `deploy.ps1`，平常建議直接使用它。

### 1. 先登入 Azure

```powershell
az login
```

### 2. 執行部署腳本

```powershell
.\deploy.ps1
```

腳本會自動完成以下動作：

1. 檢查 `az` 與 `npm` 是否存在
2. 確認 Azure CLI 已登入
3. 切換到 subscription `3b303712-1a84-45eb-bfe6-9dc125bf0e6e`
4. 執行 `npm run build`
5. 產生 `deploy.zip`
6. 執行 `az webapp deploy`
7. 以 `curl` 驗證 `https://image.timlai.dev/`
8. 預設刪除暫存的 `deploy.zip`

---

## deploy.ps1 常用參數

### 跳過 build

如果你已經先手動確認過 build，可以跳過：

```powershell
.\deploy.ps1 -SkipBuild
```

### 保留 deploy.zip

如果你想保留 zip 檔供檢查：

```powershell
.\deploy.ps1 -KeepZip
```

### 覆寫部署目標

```powershell
.\deploy.ps1 `
  -SubscriptionId 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  -ResourceGroup timlai.dev `
  -AppName image
```

---

## 手動部署流程

如果你不想用 `deploy.ps1`，也可以手動執行。

### 1. 登入並切換 subscription

```powershell
az login
az account set --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e
```

### 2. 建置專案

```powershell
cd D:\github\image-creator
npm run build
```

### 3. 建立部署 zip

```powershell
if (Test-Path deploy.zip) { Remove-Item deploy.zip -Force }

$exclude = @('node_modules', 'dist', '.git', 'graphify-out', 'deploy.zip')
Compress-Archive -Path (Get-ChildItem -Force | Where-Object { $exclude -notcontains $_.Name }) `
  -DestinationPath deploy.zip `
  -CompressionLevel Optimal
```

### 4. 部署到 App Service

```powershell
az webapp deploy `
  --resource-group timlai.dev `
  --name image `
  --subscription 3b303712-1a84-45eb-bfe6-9dc125bf0e6e `
  --src-path D:\github\image-creator\deploy.zip `
  --type zip `
  --async false
```

### 5. 驗證網站

```powershell
curl.exe -I https://image.timlai.dev/
```

---

## 注意事項

- 本專案是 Vite 靜態前端，但 Azure App Service 上透過 `server.js` 提供靜態檔案。
- `.deployment` 已設定 `SCM_DO_BUILD_DURING_DEPLOYMENT=true`，Azure 端會在部署時執行 build 流程。
- 打包時不要把 `node_modules`、`dist`、`.git`、`graphify-out` 一起放進 zip。
- 若 `az login` 已過期，請重新登入。

---

## 快速命令摘要

```powershell
az login
cd D:\github\image-creator
.\deploy.ps1
```
