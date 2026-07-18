param(
    [string]$SubscriptionId = "3b303712-1a84-45eb-bfe6-9dc125bf0e6e",
    [string]$ResourceGroup = "timlai.dev",
    [string]$AppName = "image",
    [string]$ZipPath = "deploy.zip",
    [switch]$SkipBuild,
    [switch]$KeepZip
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$zipFullPath = Join-Path $projectRoot $ZipPath
$excludeNames = @("node_modules", "dist", ".git", "graphify-out", [System.IO.Path]::GetFileName($zipFullPath))

function Require-Command {
    param([string]$Name)

    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required command '$Name' was not found in PATH."
    }
}

Require-Command "az"
Require-Command "npm"

Push-Location $projectRoot
try {
    $currentSubscription = az account show --query id -o tsv 2>$null
    if (-not $currentSubscription) {
        throw "Azure CLI is not logged in. Run 'az login' first."
    }

    if ($currentSubscription.Trim() -ne $SubscriptionId) {
        Write-Host "Switching Azure subscription to $SubscriptionId..."
        az account set --subscription $SubscriptionId
    }

    if (-not $SkipBuild) {
        Write-Host "Building project..."
        npm run build
    }

    if (Test-Path $zipFullPath) {
        Remove-Item $zipFullPath -Force
    }

    Write-Host "Creating deployment package: $zipFullPath"
    $itemsToArchive = Get-ChildItem -Force | Where-Object { $excludeNames -notcontains $_.Name }
    Compress-Archive -Path $itemsToArchive -DestinationPath $zipFullPath -CompressionLevel Optimal

    Write-Host "Deploying to Azure App Service '$AppName'..."
    az webapp deploy `
        --resource-group $ResourceGroup `
        --name $AppName `
        --subscription $SubscriptionId `
        --src-path $zipFullPath `
        --type zip `
        --async false

    $siteUrl = "https://$AppName.timlai.dev/"
    Write-Host "Deployment finished. Verifying $siteUrl"
    curl.exe -I $siteUrl
}
finally {
    if ((-not $KeepZip) -and (Test-Path $zipFullPath)) {
        Remove-Item $zipFullPath -Force
    }

    Pop-Location
}
