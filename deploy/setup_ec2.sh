#!/bin/bash
# ==============================================================================
# AWS EC2 Ubuntu Setup Script for Income Predictor
# Run this script on a fresh Ubuntu Server (e.g., 22.04 LTS or 24.04 LTS)
# ==============================================================================

set -e

APP_DIR="/var/www/mlr"
USER_NAME="ubuntu"
GITHUB_REPO="https://github.com/albertcyriac04-lgtm/mlr.git"

echo "🚀 Starting setup for ML Income Predictor on AWS EC2..."

# 1. Update system and install dependencies
echo "📦 Installing system dependencies..."
sudo apt update
sudo apt install -y python3-pip python3-venv nginx git curl

# 2. Setup project directory
echo "📁 Setting up project directory at $APP_DIR..."
if [ -d "$APP_DIR" ]; then
    sudo rm -rf "$APP_DIR"
fi
sudo mkdir -p "$APP_DIR"
sudo chown -R $USER_NAME:www-data "$APP_DIR"

# 3. Clone repository
echo "⏬ Cloning project from GitHub..."
git clone $GITHUB_REPO "$APP_DIR"
cd "$APP_DIR"

# 4. Create virtual environment and install Python packages
echo "🐍 Setting up Python virtual environment..."
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# 5. Configure Gunicorn Systemd Service
echo "⚙️ Configuring Gunicorn service..."
sudo cp deploy/gunicorn.service /etc/systemd/system/mlr.service
sudo systemctl daemon-reload
sudo systemctl enable mlr
sudo systemctl restart mlr

# 6. Configure Nginx
echo "🌐 Configuring Nginx reverse proxy..."
sudo cp deploy/nginx.conf /etc/nginx/sites-available/mlr
if [ -L "/etc/nginx/sites-enabled/default" ]; then
    sudo rm /etc/nginx/sites-enabled/default
fi
if [ ! -L "/etc/nginx/sites-enabled/mlr" ]; then
    sudo ln -s /etc/nginx/sites-available/mlr /etc/nginx/sites-enabled/
fi

sudo nginx -t
sudo systemctl restart nginx

# 7. Setup UFW Firewall
echo "🛡️ Configuring Firewall (UFW)..."
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
# Note: Un-comment the line below to enable ufw automatically.
# Usually on EC2 we rely on Security Groups, but it doesn't hurt.
# sudo ufw --force enable

echo "====================================================================="
echo "✅ Setup Complete!"
echo "Your ML application is now live."
echo "Access it via your EC2 instance's Public IPv4 DNS or IP address."
echo "====================================================================="
