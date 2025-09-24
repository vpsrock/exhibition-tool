# Exhibition Tool - Pharmaceutical Approvals Database

## 🚀 Quick Deployment Instructions

### Prerequisites
- Linux server with sudo access
- Git installed
- Internet connection

### Step-by-Step Deployment

#### 1. **Push to Git Repository**
```bash
# On your local machine (Windows)
cd "C:\Users\sudha\OneDrive\Desktop\Work\exhibition tool\app\exhibition-app"
git init
git add .
git commit -m "Initial commit - Exhibition Tool"

# Create repository on GitHub/GitLab and push
git remote add origin [YOUR_REPO_URL]
git push -u origin main
```

#### 2. **Deploy on Linux Server**
```bash
# SSH into your server
ssh user@51.15.78.47

# Download and run deployment script
wget https://raw.githubusercontent.com/[YOUR_USERNAME]/[YOUR_REPO]/main/deploy.sh
chmod +x deploy.sh

# Edit the script to add your repository URL
nano deploy.sh
# Replace [YOUR_GIT_REPO_URL] with your actual repository URL

# Run deployment
./deploy.sh
```

#### 3. **Access Your Application**
- **URL**: http://51.15.78.47:3001
- **Status**: `pm2 status`
- **Logs**: `pm2 logs exhibition-tool`

### 🔄 **Future Updates**
```bash
# SSH into server and run:
cd /var/www/exhibition-tool
./update.sh
```

## 📋 **Manual Deployment (Alternative)**

If you prefer manual deployment:

```bash
# 1. Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Install PM2
sudo npm install -g pm2

# 3. Clone repository
sudo mkdir -p /var/www/exhibition-tool
sudo chown $USER:$USER /var/www/exhibition-tool
cd /var/www
git clone [YOUR_REPO_URL] exhibition-tool
cd exhibition-tool

# 4. Install and build
npm ci --production
npm run build

# 5. Start with PM2
pm2 start ecosystem.config.json
pm2 save
sudo pm2 startup
pm2 save

# 6. Open firewall (if needed)
sudo ufw allow 3001
```

## 🛠️ **Management Commands**

```bash
# Start application
pm2 start exhibition-tool

# Stop application
pm2 stop exhibition-tool

# Restart application
pm2 restart exhibition-tool

# View logs
pm2 logs exhibition-tool

# Monitor resources
pm2 monit

# Check status
pm2 status
```

## 🔧 **Configuration**

### Port Configuration
- **Default Port**: 3001 (configured in ecosystem.config.json)
- **Python App Port**: 5000 (no conflict)

### Environment Variables
Set in `ecosystem.config.json`:
- `NODE_ENV=production`
- `PORT=3001`

## 📝 **Troubleshooting**

### Common Issues:

1. **Port 3001 already in use**:
   ```bash
   sudo lsof -i :3001
   # Kill the process or change port in ecosystem.config.json
   ```

2. **Permission issues**:
   ```bash
   sudo chown -R $USER:$USER /var/www/exhibition-tool
   ```

3. **Build fails**:
   ```bash
   # Clear cache and rebuild
   rm -rf .next node_modules
   npm install
   npm run build
   ```

4. **PM2 not starting on reboot**:
   ```bash
   sudo pm2 startup
   pm2 save
   ```

## 🌐 **Access Points**

- **Exhibition Tool**: http://51.15.78.47:3001
- **Existing Python App**: http://51.15.78.47:5000 (unchanged)

## 📊 **Performance Notes**

- **Memory Usage**: ~100-200MB
- **CPU Usage**: Minimal for this app
- **Build Time**: ~2-3 minutes
- **Startup Time**: ~10-20 seconds

## Development

To run locally:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
