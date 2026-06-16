#!/usr/bin/env pwsh
# Deployment script for product-catalogue

$ErrorActionPreference = "Continue"
$output = @()

try {
    $output += "=== GIT STATUS ==="
    $status = & git status 2>&1
    $output += $status
    
    $output += "`n=== GIT ADD ALL ==="
    & git add -A 2>&1 | ForEach-Object { $output += $_ }
    
    $output += "`n=== GIT COMMIT ==="
    $commit = & git commit -m "Deploy advanced catalogue app with login and role-based features" 2>&1
    $output += $commit
    
    $output += "`n=== GIT REMOTE ==="
    $remote = & git remote -v 2>&1
    $output += $remote
    
    $output += "`n=== GIT PUSH ==="
    $push = & git push origin main 2>&1
    $output += $push
    
    $output += "`n=== DEPLOYMENT COMPLETE ==="
}
catch {
    $output += "ERROR: $_"
}

# Write output to file
$output | Out-File -FilePath "deploy-log.txt" -Encoding UTF8 -Force

# Also display to console
$output | ForEach-Object { Write-Host $_ }
