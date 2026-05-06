#!/bin/bash

# LamarSaya Deployment Script
# Usage: ./deploy.sh "commit message"

echo "🚀 LamarSaya Deployment Script"
echo "================================"

# Check if commit message provided
if [ -z "$1" ]; then
    echo "❌ Error: Commit message required"
    echo "Usage: ./deploy.sh \"your commit message\""
    exit 1
fi

COMMIT_MSG="$1"

echo ""
echo "📦 Adding all files..."
git add .

echo ""
echo "💾 Committing changes..."
git commit -m "$COMMIT_MSG"

if [ $? -ne 0 ]; then
    echo "⚠️  No changes to commit or commit failed"
    exit 1
fi

echo ""
echo "🌐 Pushing to GitHub..."
git push origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Deployment successful!"
    echo "🔗 Your site will be live at: https://inantwm.github.io/Lamarsaya/"
    echo "⏱️  Please wait 1-2 minutes for GitHub Pages to update"
else
    echo ""
    echo "❌ Push failed. Please check your connection and credentials."
    exit 1
fi
