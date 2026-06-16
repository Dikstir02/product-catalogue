#!/usr/bin/env pwsh
# Robust deployment script with detailed output

$ErrorActionPreference = "Continue"
Set-Location "c:\Users\Dexter\Desktop\product-catalogue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "DEPLOYING PRODUCT CATALOGUE APP v2" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Show current state
Write-Host "[1/6] Current Git Status:" -ForegroundColor Yellow
& git status 2>&1
Write-Host ""

# Step 2: Show unstaged changes
Write-Host "[2/6] Files to commit:" -ForegroundColor Yellow
& git diff --name-only 2>&1
& git ls-files --others --exclude-standard 2>&1
Write-Host ""

# Step 3: Stage all files
Write-Host "[3/6] Staging all files..." -ForegroundColor Yellow
& git add -A 2>&1
& git add -f index.html app.js styles.css 2>&1
Write-Host "Done" -ForegroundColor Green
Write-Host ""

# Step 4: Create commit
Write-Host "[4/6] Creating commit..." -ForegroundColor Yellow
$commitResult = & git commit -m "Deploy advanced catalogue app with login and role-based features" --allow-empty 2>&1
Write-Host $commitResult -ForegroundColor Green
Write-Host ""

# Step 5: Verify remote
Write-Host "[5/6] Remote configuration:" -ForegroundColor Yellow
& git remote -v 2>&1
Write-Host ""

# Step 6: Push to GitHub
Write-Host "[6/6] Pushing to GitHub (master branch)..." -ForegroundColor Yellow
$pushResult = & git push origin master --verbose 2>&1
Write-Host $pushResult -ForegroundColor Green
Write-Host ""

# Final status
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "LATEST COMMITS:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
& git log --oneline -5 2>&1
Write-Host ""

Write-Host "✅ DEPLOYMENT COMPLETE!" -ForegroundColor Green
Write-Host "Live site: https://dikstir02.github.io/product-catalogue/" -ForegroundColor Cyan
Write-Host "May take 1-2 minutes to update" -ForegroundColor Yellow
Write-Host ""

# Save log to file
"Deployment Log - $(Get-Date)" | Out-File "deploy-result.txt" -Append
& git log --oneline -10 | Out-File "deploy-result.txt" -Append
