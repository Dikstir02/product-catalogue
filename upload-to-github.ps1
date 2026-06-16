# Upload the product-catalogue folder to GitHub using Git and GitHub CLI.
# Run this script after installing Git and GitHub CLI.

param(
    [Parameter(Mandatory=$true)]
    [string]$RepoName,

    [Parameter(Mandatory=$true)]
    [string]$GitHubUser
)

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host 'Error: git is not installed or not on PATH.' -ForegroundColor Red
    return
}

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Host 'Warning: GitHub CLI (gh) is not installed. The repo can still be created from GitHub manually.' -ForegroundColor Yellow
}

Push-Location $PSScriptRoot

if (-not (Test-Path .git)) {
    git init
    git add .
    git commit -m 'Initial product-catalogue site commit'
} else {
    git add .
    git commit -m 'Update product-catalogue site' -q
}

$remoteUrl = "https://github.com/$GitHubUser/$RepoName.git"

git remote remove origin 2>$null
if (Get-Command gh -ErrorAction SilentlyContinue) {
    gh auth status 2>$null
    if ($LASTEXITCODE -eq 0) {
        gh repo create "$GitHubUser/$RepoName" --public --source=. --push
        Write-Host "Repository created and pushed: $remoteUrl" -ForegroundColor Green
    } else {
        Write-Host 'GitHub CLI authentication failed. Please run gh auth login and retry.' -ForegroundColor Yellow
        git remote add origin $remoteUrl
        git push -u origin main
    }
} else {
    Write-Host 'GitHub CLI not available. You can create the repo manually and then run:' -ForegroundColor Yellow
    Write-Host "  git remote add origin $remoteUrl"
    Write-Host '  git branch -M main'
    Write-Host '  git push -u origin main'
}

Pop-Location
