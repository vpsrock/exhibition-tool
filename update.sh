#!/bin/bash

# Quick Update Script
echo "🔄 Updating Exhibition Tool..."

cd /var/www/exhibition-tool

# Pull latest changes
git pull origin main

# Install any new dependencies
npm ci --production

# Rebuild the application
npm run build

# Restart the application
pm2 restart exhibition-tool

echo "✅ Update completed!"
echo "🌐 App is running at: http://51.15.78.47:3001"