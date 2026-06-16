@echo off
REM Simple batch script to deploy to GitHub
cd /d "c:\Users\Dexter\Desktop\product-catalogue"

echo.
echo === Git Status ===
git status

echo.
echo === Staging Changes ===
git add -A

echo.
echo === Creating Commit ===
git commit -m "Deploy advanced catalogue app with role-based access control and bulk operations"

echo.
echo === Pushing to GitHub ===
git push origin main

echo.
echo === Deployment Complete ===
echo Your changes have been pushed to GitHub Pages
echo Live at: https://dikstir02.github.io/product-catalogue/
pause
