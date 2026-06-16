#!/usr/bin/env python3
import subprocess
import sys

try:
    # Get the current commit
    result = subprocess.run(['git', 'rev-parse', 'HEAD'], 
                          cwd=r'c:\Users\Dexter\Desktop\product-catalogue',
                          capture_output=True, text=True)
    commit_hash = result.stdout.strip()
    print(f"Current commit: {commit_hash}")
    
    # Show files in commit
    result = subprocess.run(['git', 'ls-tree', '-r', commit_hash], 
                          cwd=r'c:\Users\Dexter\Desktop\product-catalogue',
                          capture_output=True, text=True)
    print("\nFiles in commit:")
    for line in result.stdout.split('\n')[:20]:  # First 20 files
        if line.strip():
            print(line)
    
    # Show git log
    result = subprocess.run(['git', 'log', '--oneline', '-10'], 
                          cwd=r'c:\Users\Dexter\Desktop\product-catalogue',
                          capture_output=True, text=True)
    print("\nRecent commits:")
    print(result.stdout)
    
    # Check git status
    result = subprocess.run(['git', 'status'], 
                          cwd=r'c:\Users\Dexter\Desktop\product-catalogue',
                          capture_output=True, text=True)
    print("\nGit status:")
    print(result.stdout)
    
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
