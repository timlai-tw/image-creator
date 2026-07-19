param(
    [string]$SubscriptionId = "3b303712-1a84-45eb-bfe6-9dc125bf0e6e",
    [string]$ResourceGroup = "timlai.dev",
    [string]$AppName = "image",
    [string]$SiteUrl = "https://image.timlai.dev/",
    [string]$ZipPath = "deploy.zip",
    [switch]$SkipBuild,
    [switch]$KeepZip
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$zipFullPath = if ([System.IO.Path]::IsPathRooted($ZipPath)) {
    [System.IO.Path]::GetFullPath($ZipPath)
} else {
    [System.IO.Path]::GetFullPath((Join-Path $projectRoot $ZipPath))
}

function Require-Command {
    param([string]$Name)

    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required command '$Name' was not found in PATH."
    }
}

function Assert-LastExitCode {
    param([string]$Operation)

    if ($LASTEXITCODE -ne 0) {
        throw "$Operation failed with exit code $LASTEXITCODE."
    }
}

Require-Command "az"
Require-Command "npm"

Push-Location $projectRoot
try {
    Write-Host "Checking Azure access and deployment target..."
    $accountId = az account show --subscription $SubscriptionId --query id --output tsv --only-show-errors
    Assert-LastExitCode "Azure account check"
    if ($accountId.Trim() -ne $SubscriptionId) {
        throw "Azure CLI returned subscription '$accountId' instead of '$SubscriptionId'."
    }

    $appState = az webapp show `
        --resource-group $ResourceGroup `
        --name $AppName `
        --subscription $SubscriptionId `
        --query state `
        --output tsv `
        --only-show-errors
    Assert-LastExitCode "App Service lookup"
    if ($appState.Trim() -ne "Running") {
        throw "App Service '$AppName' is not running (state: $appState)."
    }

    if (-not $SkipBuild) {
        Write-Host "Building project..."
        npm run build
        Assert-LastExitCode "Project build"
    }

    $requiredPaths = @(
        (Join-Path $projectRoot "dist\index.html"),
        (Join-Path $projectRoot "server.js"),
        (Join-Path $projectRoot "package.json"),
        (Join-Path $projectRoot "package-lock.json")
    )
    foreach ($requiredPath in $requiredPaths) {
        if (-not (Test-Path $requiredPath -PathType Leaf)) {
            throw "Required deployment file was not found: $requiredPath"
        }
    }

    $builtHtml = Get-Content (Join-Path $projectRoot "dist\index.html") -Raw
    $assetMatch = [regex]::Match($builtHtml, 'src="(?<path>/assets/[^"?]+\.js)"')
    if (-not $assetMatch.Success) {
        throw "Could not find the generated JavaScript asset in dist/index.html."
    }
    $expectedAssetPath = $assetMatch.Groups["path"].Value

    if (Test-Path $zipFullPath) {
        Remove-Item $zipFullPath -Force
    }

    Write-Host "Creating deployment package: $zipFullPath"
    Compress-Archive `
        -Path ".\dist", ".\server.js", ".\package.json", ".\package-lock.json" `
        -DestinationPath $zipFullPath `
        -CompressionLevel Optimal

    $archive = [System.IO.Compression.ZipFile]::OpenRead($zipFullPath)
    try {
        $entryNames = @($archive.Entries | ForEach-Object FullName)
        foreach ($entryName in @("dist/index.html", "server.js", "package.json", "package-lock.json")) {
            if ($entryNames -notcontains $entryName) {
                throw "Deployment package is missing '$entryName'."
            }
        }
    } finally {
        $archive.Dispose()
    }

    Write-Host "Configuring App Service for a pre-built package..."
    az webapp config appsettings set `
        --resource-group $ResourceGroup `
        --name $AppName `
        --subscription $SubscriptionId `
        --settings SCM_DO_BUILD_DURING_DEPLOYMENT=false WEBSITE_RUN_FROM_PACKAGE=1 `
        --output none `
        --only-show-errors
    Assert-LastExitCode "App Service configuration"

    Write-Host "Restarting App Service to refresh the deployment environment..."
    az webapp restart `
        --resource-group $ResourceGroup `
        --name $AppName `
        --subscription $SubscriptionId `
        --only-show-errors
    Assert-LastExitCode "App Service restart"

    Write-Host "Deploying to Azure App Service '$AppName'..."
    az webapp deploy `
        --resource-group $ResourceGroup `
        --name $AppName `
        --subscription $SubscriptionId `
        --src-path $zipFullPath `
        --type zip `
        --clean true `
        --restart true `
        --track-status true `
        --timeout 1800000 `
        --only-show-errors
    Assert-LastExitCode "Zip deployment"

    Write-Host "Verifying deployed version at $SiteUrl"
    $siteResponse = Invoke-WebRequest -Uri $SiteUrl -MaximumRedirection 5 -TimeoutSec 90 -UseBasicParsing
    if ($siteResponse.StatusCode -ne 200) {
        throw "Site verification returned HTTP $($siteResponse.StatusCode)."
    }
    if ($siteResponse.Content -notmatch [regex]::Escape($expectedAssetPath)) {
        throw "The site responded, but it does not reference this build's asset '$expectedAssetPath'."
    }

    $assetUrl = [System.Uri]::new([System.Uri]$SiteUrl, $expectedAssetPath).AbsoluteUri
    $assetResponse = Invoke-WebRequest -Uri $assetUrl -TimeoutSec 90 -UseBasicParsing
    if ($assetResponse.StatusCode -ne 200) {
        throw "Asset verification returned HTTP $($assetResponse.StatusCode) for $assetUrl."
    }

    Write-Host "Deployment succeeded: $SiteUrl"
    Write-Host "Verified asset: $expectedAssetPath"
} finally {
    if ((-not $KeepZip) -and (Test-Path $zipFullPath)) {
        Remove-Item $zipFullPath -Force
    }

    Pop-Location
}