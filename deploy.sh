#!/bin/bash

echo "🚀 Deploying Job Board Platform..."

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📁 Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial commit - Job Board Platform"
fi

echo "✅ Project ready for deployment!"
echo ""
echo "📋 Next Steps:"
echo "1. Push to GitHub: git remote add origin YOUR_GITHUB_REPO_URL"
echo "2. Deploy Backend to Railway: https://railway.app"
echo "3. Deploy Frontend to Vercel: https://vercel.com"
echo ""
echo "📖 See DEPLOYMENT.md for detailed instructions"
