#!/usr/bin/env python3
import os
import subprocess
import sys
import json
from datetime import datetime

repo_path = r'c:\Users\Dexter\Desktop\product-catalogue'
os.chdir(repo_path)

log_file = open('deployment_log.txt', 'w')

def log(message):
    print(message)
    log_file.write(message + '\n')
    log_file.flush()

log(f"====== DEPLOYMENT LOG ======")
log(f"Time: {datetime.now()}")
log(f"Path: {repo_path}")
log("")

try:
    # Step 1: Check current status
    log("=== STEP 1: GIT STATUS ===")
    result = subprocess.run(['git', 'status', '--short'], capture_output=True, text=True, timeout=10)
    log(f"Exit code: {result.returncode}")
    log(f"Output: {result.stdout if result.stdout else '(no changes)'}")
    log(f"Error: {result.stderr if result.stderr else '(none)'}")
    log("")
    
    # Step 2: Stage files
    log("=== STEP 2: STAGING FILES ===")
    files_to_add = ['index.html', 'app.js', 'styles.css']
    for f in files_to_add:
        result = subprocess.run(['git', 'add', f], capture_output=True, text=True, timeout=10)
        log(f"  {f}: exit code {result.returncode}")
    log("")
    
    # Step 3: Check staged files
    log("=== STEP 3: STAGED FILES ===")
    result = subprocess.run(['git', 'diff', '--cached', '--name-only'], capture_output=True, text=True, timeout=10)
    log(result.stdout if result.stdout else "(no staged files)")
    log("")
    
    # Step 4: Create commit
    log("=== STEP 4: CREATING COMMIT ===")
    result = subprocess.run(
        ['git', 'commit', '-m', 'Upgrade to advanced catalogue v2 with login and RBAC'],
        capture_output=True, text=True, timeout=10
    )
    log(f"Exit code: {result.returncode}")
    log(f"Output: {result.stdout if result.stdout else '(commit created)'}")
    log(f"Error: {result.stderr if result.stderr else '(none)'}")
    log("")
    
    # Step 5: Show remote config
    log("=== STEP 5: REMOTE CONFIG ===")
    result = subprocess.run(['git', 'remote', '-v'], capture_output=True, text=True, timeout=10)
    log(result.stdout)
    log("")
    
    # Step 6: Push to GitHub
    log("=== STEP 6: PUSHING TO GITHUB ===")
    result = subprocess.run(['git', 'push', 'origin', 'master'], capture_output=True, text=True, timeout=20)
    log(f"Exit code: {result.returncode}")
    log(f"Output: {result.stdout if result.stdout else '(push successful)'}")
    log(f"Error: {result.stderr if result.stderr else '(none)'}")
    log("")
    
    # Step 7: Show recent commits
    log("=== STEP 7: RECENT COMMITS ===")
    result = subprocess.run(['git', 'log', '--oneline', '-5'], capture_output=True, text=True, timeout=10)
    log(result.stdout)
    log("")
    
    log("====== DEPLOYMENT COMPLETE ======")
    
except subprocess.TimeoutExpired:
    log("ERROR: Command timed out")
except Exception as e:
    log(f"ERROR: {e}")

log_file.close()

# Print log file to console
try:
    with open('deployment_log.txt', 'r') as f:
        print("\n\n===== LOG FILE CONTENTS =====")
        print(f.read())
except:
    print("Could not read log file")

sys.exit(0)
