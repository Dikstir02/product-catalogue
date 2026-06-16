#!/usr/bin/env python3
"""Direct git operations using GitPython"""
import sys
import os
from pathlib import Path

repo_path = r'c:\Users\Dexter\Desktop\product-catalogue'

try:
    # Try to import GitPython
    from git import Repo
    print("✓ GitPython imported successfully")
except ImportError:
    print("! GitPython not found, installing...")
    os.system(f"{sys.executable} -m pip install GitPython")
    from git import Repo

# Open repository
print(f"Opening repository at: {repo_path}")
repo = Repo(repo_path)

# Check current status
print(f"\n📊 Current Status:")
print(f"  Branch: {repo.active_branch.name}")
print(f"  Commit: {repo.head.commit.hexsha[:8]}")
print(f"  Dirty: {repo.is_dirty()}")

if not repo.is_dirty():
    print("  No changes detected")
    # Check if local file is different from what's committed
    import difflib
    local_index_html = Path(repo_path) / "index.html"
    if local_index_html.exists():
        with open(local_index_html, 'r', encoding='utf-8') as f:
            content = f.read()
            if 'login-screen' in content:
                print("  ✓ Local index.html has login screen (advanced version)")
            else:
                print("  ✗ Local index.html is old version (no login)")

# Stage files
print(f"\n📝 Staging files...")
files = ['index.html', 'app.js', 'styles.css']
for f in files:
    file_path = Path(repo_path) / f
    if file_path.exists():
        repo.index.add([f])
        print(f"  ✓ Staged {f}")

# Check status after staging
print(f"\n📋 Staged files:")
for item in repo.index.diff("HEAD"):
    print(f"  {item.change_type}: {item.b_path}")

# Create commit
if repo.is_dirty():
    print(f"\n💾 Creating commit...")
    commit = repo.index.commit("Upgrade to advanced catalogue v2 with login and role-based access control")
    print(f"  ✓ Commit created: {commit.hexsha[:8]}")
    print(f"  Message: {commit.message.strip()}")
else:
    print(f"\n(No changes to commit - files already staged)")

# Push to origin
print(f"\n🚀 Pushing to GitHub...")
try:
    origin = repo.remote('origin')
    print(f"  Remote URL: {origin.url}")
    result = origin.push()
    print(f"  ✓ Push successful!")
    for push_info in result:
        print(f"    {push_info.summary}")
except Exception as e:
    print(f"  ✗ Push failed: {e}")
    sys.exit(1)

# Show recent commits
print(f"\n📜 Recent commits:")
for commit in repo.iter_commits('HEAD', max_count=3):
    print(f"  {commit.hexsha[:8]} - {commit.message.strip()}")

print("\n✅ Deployment complete!")
print(f"Live site should update at: https://dikstir02.github.io/product-catalogue/")
print(f"(May take 1-2 minutes to rebuild)")

sys.exit(0)
