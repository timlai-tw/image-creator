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
- `.deployment` sets `SCM_DO_BUILD_DURING_DEPLOYMENT=true`, but the two most recent OneDeploy attempts failed while running the Oryx build.
- The project now has a minimal static file server and a `start` script; local production build, startup, and HTTP smoke test pass.

## Architecture

No new Azure resources. Reuse existing App Service `image` as-is.

Application-level changes needed:
1. Add a minimal dependency-free Node static file server (`server.js`) that serves `dist/` on `process.env.PORT` (Azure Linux App Service default port 8080).
2. Add `"start": "node server.js"` to `package.json` so Oryx/App Service knows how to start the app after build.
3. No changes to existing infra, no Bicep/Terraform/azd files (not used here — deployment target is a pre-existing manually created App Service).

## Deployment

1. Add `server.js` + update `package.json` `start` script.
2. Build and smoke-test locally (`npm run build`, run `node server.js`, curl `http://localhost:8080`).
3. Disable `SCM_DO_BUILD_DURING_DEPLOYMENT`, package the locally validated `dist/`, `server.js`, `package.json`, and `package-lock.json`, then deploy via `az webapp deploy --type zip` to resource group `timlai.dev`, app `image`, subscription `3b303712-1a84-45eb-bfe6-9dc125bf0e6e`.
4. Verify deployment: check deployment status, then curl the live hostnames (`https://image.timlai.dev`, `https://image-abhyhdd4bfesd3cc.japaneast-01.azurewebsites.net`).

## Security

- No secrets/credentials introduced. Static site only, no backend, no API keys required for this deployment.
- No inbound app settings changes; existing App Service auth/network config left untouched.

## Validation Proof

- 2026-07-19: `npm run build` passed (`tsc --noEmit && vite build`, Vite 8.1.0, 10 modules transformed).
- 2026-07-19: `npm start` listened on port 8080 and `Invoke-WebRequest http://127.0.0.1:8080/` returned HTTP 200 with the generated application script reference.
- 2026-07-19: Azure target verified as running Linux App Service `image`, runtime `NODE|24-lts`, HTTPS-only, with custom hostname `image.timlai.dev`.
- 2026-07-19: No infrastructure templates or RBAC changes are involved; static role verification is not applicable.
- 2026-07-19: OneDeploy deployment `acf2c1a3-5fad-4ac9-9e31-e3a79b4d8dfc` completed successfully and became active.
- 2026-07-19: `https://image.timlai.dev/` and the deployed JavaScript asset returned HTTP 200; the live HTML references the current build asset `/assets/index-yEEs9IeB.js`.
- 2026-07-19: Added `deploy.ps1` to reproduce the validated build, package deployment, and live version verification flow.
