cd /d "c:\Users\Dexter\Desktop\product-catalogue"

echo Starting deployment... > deploy_output.txt
echo. >> deploy_output.txt

echo === GIT STATUS === >> deploy_output.txt
git status >> deploy_output.txt 2>&1
echo. >> deploy_output.txt

echo === STAGING FILES === >> deploy_output.txt
git add index.html app.js styles.css >> deploy_output.txt 2>&1
echo Files staged >> deploy_output.txt
echo. >> deploy_output.txt

echo === COMMITTING === >> deploy_output.txt
git commit -m "Upgrade to advanced catalogue with login and role-based access control" >> deploy_output.txt 2>&1
echo Commit created >> deploy_output.txt
echo. >> deploy_output.txt

echo === PUSHING === >> deploy_output.txt
git push origin master >> deploy_output.txt 2>&1
echo Push completed >> deploy_output.txt
echo. >> deploy_output.txt

echo === FINAL STATUS === >> deploy_output.txt
git log --oneline -3 >> deploy_output.txt 2>&1

echo. >> deploy_output.txt
echo === DEPLOYMENT COMPLETE === >> deploy_output.txt

type deploy_output.txt
pause
