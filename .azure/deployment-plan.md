# Azure Deployment Plan

## Status

Deployed

## Scope

Deploy the existing `image-creator` project (Vite + TypeScript static SPA, no backend API) to the **existing** Azure App Service `image` (Linux, Node 24-lts) in resource group `timlai.dev`, subscription `3b303712-1a84-45eb-bfe6-9dc125bf0e6e` (Visual Studio Enterprise 訂閱 – MPN), region `japaneast`. Mode: MODIFY (target infra already exists, no new resources created).

## Analysis

- Project: `local-image-workbench` — pure client-side Vite/TS app (`src/main.ts`, `index.html`), builds static assets into `dist/`.
- `package.json` currently has no `start` script and no server code — the app is 100% static.
- Existing App Service `image`:
  - Resource ID: `/subscriptions/3b303712-1a84-45eb-bfe6-9dc125bf0e6e/resourceGroups/timlai.dev/providers/Microsoft.Web/sites/image`
  - Runtime: `NODE|24-lts` (Linux), SKU: Basic, State: Running
  - Hostnames: `image.timlai.dev`, `image-abhyhdd4bfesd3cc.japaneast-01.azurewebsites.net`
  - No app settings currently configured.
- `.deployment` already sets `SCM_DO_BUILD_DURING_DEPLOYMENT=true`, so Oryx will run `npm install` + `npm run build` (build script = `tsc --noEmit && vite build`) during zip deploy.
- Gap: after Oryx builds `dist/`, there is nothing to serve the static files (no start command). Need a minimal static file server.

## Architecture

No new Azure resources. Reuse existing App Service `image` as-is.

Application-level changes needed:
1. Add a minimal dependency-free Node static file server (`server.js`) that serves `dist/` on `process.env.PORT` (Azure Linux App Service default port 8080).
2. Add `"start": "node server.js"` to `package.json` so Oryx/App Service knows how to start the app after build.
3. No changes to existing infra, no Bicep/Terraform/azd files (not used here — deployment target is a pre-existing manually created App Service).

## Deployment

1. Add `server.js` + update `package.json` `start` script.
2. Build and smoke-test locally (`npm run build`, run `node server.js`, curl `http://localhost:8080`).
3. Zip the project source (excluding `node_modules`, `dist`, `.git`) and deploy via `az webapp deploy --type zip` (Oryx remote build) to resource group `timlai.dev`, app `image`, subscription `3b303712-1a84-45eb-bfe6-9dc125bf0e6e`.
4. Verify deployment: check deployment status, then curl the live hostnames (`https://image.timlai.dev`, `https://image-abhyhdd4bfesd3cc.japaneast-01.azurewebsites.net`).

## Security

- No secrets/credentials introduced. Static site only, no backend, no API keys required for this deployment.
- No inbound app settings changes; existing App Service auth/network config left untouched.

## Validation Proof

Pending — to be filled in after deployment with HTTP status checks against the live site.
