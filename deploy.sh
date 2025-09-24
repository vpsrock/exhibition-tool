#!/bin/bash

# Exhibition Tool Deployment Script
echo "🚀 Starting Exhibition Tool Deployment..."

# Update system packages
echo "📦 Updating system packages..."
sudo apt update

# Install Node.js 18 (if not installed)
if ! command -v node &> /dev/null; then
    echo "📥 Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    echo "✅ Node.js is already installed"
fi

# Install PM2 globally (if not installed)
if ! command -v pm2 &> /dev/null; then
    echo "📥 Installing PM2..."
    sudo npm install -g pm2
else
    echo "✅ PM2 is already installed"
fi

# Create project directory
sudo mkdir -p /var/www/exhibition-tool
sudo chown $USER:$USER /var/www/exhibition-tool

# Clone or update the repository
cd /var/www
if [ -d "exhibition-tool/.git" ]; then
    echo "🔄 Updating existing repository..."
    cd exhibition-tool
    git pull origin main
else
    echo "📥 Cloning repository..."
    git clone [YOUR_GIT_REPO_URL] exhibition-tool
    cd exhibition-tool
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --production

# Build the application
echo "🔨 Building application..."
npm run build

# Stop existing PM2 process (if running)
pm2 stop exhibition-tool 2>/dev/null || true
pm2 delete exhibition-tool 2>/dev/null || true

# Start the application with PM2
echo "🚀 Starting application..."
pm2 start ecosystem.config.json

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
sudo pm2 startup
pm2 save

# Setup firewall rule for port 3001 (if ufw is enabled)
if command -v ufw &> /dev/null && sudo ufw status | grep -q "Status: active"; then
    echo "🔒 Opening port 3001 in firewall..."
    sudo ufw allow 3001
fi

echo "✅ Deployment completed!"
echo "🌐 Your app should be accessible at: http://51.15.78.47:3001"
echo "📊 Check status with: pm2 status"
echo "📝 Check logs with: pm2 logs exhibition-tool"