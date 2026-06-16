@echo off
cd /d "c:\Users\Dexter\Desktop\product-catalogue"

echo. > git_deploy.log
echo ======================== >> git_deploy.log
echo DEPLOYMENT LOG >> git_deploy.log
echo ======================== >> git_deploy.log
echo Time: %date% %time% >> git_deploy.log
echo. >> git_deploy.log

echo [Step 1] Git Status >> git_deploy.log
git status >> git_deploy.log 2>&1

echo. >> git_deploy.log
echo [Step 2] Add files >> git_deploy.log
git add -A >> git_deploy.log 2>&1
git add -f index.html app.js styles.css >> git_deploy.log 2>&1

echo. >> git_deploy.log
echo [Step 3] Commit >> git_deploy.log
git commit -m "Deploy advanced catalogue v2 with login and RBAC" --allow-empty >> git_deploy.log 2>&1

echo. >> git_deploy.log
echo [Step 4] Remote >> git_deploy.log
git remote -v >> git_deploy.log 2>&1

echo. >> git_deploy.log
echo [Step 5] Push >> git_deploy.log
git push origin master >> git_deploy.log 2>&1

echo. >> git_deploy.log
echo [Step 6] Latest commits >> git_deploy.log
git log --oneline -5 >> git_deploy.log 2>&1

echo DEPLOYMENT COMPLETE
