#!/bin/bash

# Quick Start Script for Vercel Deployment
# This script will help you prepare and deploy your Fantasy Football app to Vercel

set -e

echo "🚀 Fantasy Football App - Vercel Deployment Quick Start"
echo "========================================================"
echo ""

# Check if we're in the right directory
if [ ! -f "export_mongodb.sh" ] || [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    echo "   Expected structure:"
    echo "   ├── backend/"
    echo "   ├── frontend/"
    echo "   ├── data/"
    echo "   ├── export_mongodb.sh"
    echo "   └── deploy_to_vercel.sh"
    exit 1
fi

echo "✅ Project structure verified"
echo ""

# Step 1: Export MongoDB data
echo "📤 Step 1: Exporting MongoDB data..."
if [ -f "export_mongodb.sh" ]; then
    chmod +x export_mongodb.sh
    ./export_mongodb.sh
    echo "✅ MongoDB export completed"
else
    echo "❌ MongoDB export script not found"
    exit 1
fi

echo ""

# Step 2: Check backend configuration
echo "🔧 Step 2: Verifying backend configuration..."
if [ -f "backend/vercel.json" ]; then
    echo "✅ Backend vercel.json found"
else
    echo "❌ Backend vercel.json not found"
    exit 1
fi

if [ -f "backend/src/index.js" ]; then
    echo "✅ Backend index.js found"
else
    echo "❌ Backend index.js not found"
    exit 1
fi

# Step 3: Check frontend configuration
echo "🎨 Step 3: Verifying frontend configuration..."
if [ -f "frontend/vercel.json" ]; then
    echo "✅ Frontend vercel.json found"
else
    echo "❌ Frontend vercel.json not found"
    exit 1
fi

# Step 4: Check environment files
echo "⚙️  Step 4: Checking environment configuration..."
if [ -f "backend/env.production.example" ]; then
    echo "✅ Backend production env example found"
else
    echo "❌ Backend production env example not found"
fi

if [ -f "frontend/env.production.example" ]; then
    echo "✅ Frontend production env example found"
else
    echo "❌ Frontend production env example not found"
fi

echo ""

# Step 5: Display next steps
echo "🎯 Next Steps for Vercel Deployment:"
echo "====================================="
echo ""
echo "1. 📊 Set up MongoDB Atlas:"
echo "   - Create MongoDB Atlas cluster"
echo "   - Import data from mongodb_exports/ directory"
echo "   - Get your connection string"
echo ""
echo "2. 🔧 Deploy Backend to Vercel:"
echo "   - Go to https://vercel.com/dashboard"
echo "   - Import your GitHub repository"
echo "   - Set root directory to 'backend'"
echo "   - Configure environment variables (see backend/env.production.example)"
echo ""
echo "3. 🎨 Deploy Frontend to Vercel:"
echo "   - Create new project in Vercel"
echo "   - Import same GitHub repository"
echo "   - Set root directory to 'frontend'"
echo "   - Configure environment variables (see frontend/env.production.example)"
echo ""
echo "4. 🔗 Update URLs:"
echo "   - Update CORS_ORIGIN in backend with frontend URL"
echo "   - Update REACT_APP_API_URL in frontend with backend URL"
echo ""
echo "5. 🚀 Redeploy both projects"
echo ""

# Step 6: Check if Vercel CLI is installed
echo "🔍 Checking Vercel CLI installation..."
if command -v vercel &> /dev/null; then
    echo "✅ Vercel CLI is installed"
    echo ""
    echo "💡 Pro tip: You can also deploy using Vercel CLI:"
    echo "   cd backend && vercel"
    echo "   cd frontend && vercel"
else
    echo "⚠️  Vercel CLI not installed"
    echo "   Install with: npm i -g vercel"
    echo "   Or deploy through the web dashboard"
fi

echo ""
echo "📚 For detailed instructions, see: VERCEL_DEPLOYMENT.md"
echo ""
echo "🎉 Your project is ready for Vercel deployment!"
echo ""
echo "📁 Files created/modified:"
echo "   ✅ backend/vercel.json"
echo "   ✅ backend/src/index.js"
echo "   ✅ backend/package.json (updated)"
echo "   ✅ frontend/vercel.json"
echo "   ✅ export_mongodb.sh"
echo "   ✅ VERCEL_DEPLOYMENT.md"
echo "   ✅ deploy_to_vercel.sh"
echo ""
echo "�� Happy deploying!"
