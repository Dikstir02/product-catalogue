@echo off
setlocal enabledelayedexpansion

cd /d "c:\Users\Dexter\Desktop\product-catalogue"

echo ============================================
echo PRODUCT CATALOGUE - DEPLOYMENT SCRIPT
echo ============================================
echo.

echo [1/5] Checking repository status...
git status
echo.

echo [2/5] Staging all changes...
git add -A
git add -f index.html app.js styles.css
echo Status after add:
git status

echo.
echo [3/5] Creating commit...
git commit -m "Deploy advanced catalogue app v2 with login and role-based access" --allow-empty
echo.

echo [4/5] Checking remote...
git remote -v
echo.

echo [5/5] Pushing to master branch...
git push origin master -v
echo.

echo ============================================
echo DEPLOYMENT STATUS
echo ============================================
git log --oneline -3
echo.
echo Live site should update at:
echo https://dikstir02.github.io/product-catalogue/
echo.
pause
