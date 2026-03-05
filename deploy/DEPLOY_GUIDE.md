# 🚀 AWS EC2 Deployment Guide

Follow these steps to deploy the **Income Predictor ML App** to a fresh AWS EC2 instance.

## 1. Launch EC2 Instance

1. Log into your [AWS Console](https://console.aws.amazon.com/).
2. Navigate to **EC2** > **Launch Instance**.
3. **Name**: `ML-Income-Predictor`
4. **AMI**: Choose **Ubuntu Server 22.04 LTS** or **24.04 LTS** (64-bit x86).
5. **Instance Type**: `t2.micro` (free-tier eligible).
6. **Key Pair**: Create a new `.pem` key pair or select an existing one. Save it securely.
7. **Network Settings**:
   - Check **Allow SSH traffic from Anywhere**
   - Check **Allow HTTP traffic from the internet**

## 2. Push Code to GitHub

Ensure all your local code is uploaded to your GitHub repository:
```bash
git add .
git commit -m "Add ML app and deployment scripts"
git push origin main
```
*Your script uses repository: `https://github.com/albertcyriac04-lgtm/mlr.git`*

## 3. SSH into Your Server

Open a terminal on your computer and SSH into the EC2 instance using the Public IPv4 DNS (found in the AWS Console) and your key pair:
```bash
chmod 400 your-key.pem
ssh -i "your-key.pem" ubuntu@<your-ec2-public-ip>
```

## 4. One-Click Setup Script

We have provided an automated deployment script that handles dependencies, Nginx, Gunicorn, and Systemd.

Clone the repository to get the deploy script:
```bash
git clone https://github.com/albertcyriac04-lgtm/mlr.git
cd mlr
```

Run the setup script:
```bash
chmod +x deploy/setup_ec2.sh
./deploy/setup_ec2.sh
```

## 5. View Your Live Application

Once the script finishes printing "✅ Setup Complete!", your application is live.

Open your browser and navigate to the public IP address of your EC2 instance (e.g. `http://1.2.3.4`).

---

## Troubleshooting commands

If something isn't working, here are useful commands to check logs.

**Check Nginx Status/Logs:**
```bash
sudo systemctl status nginx
sudo tail -f /var/log/nginx/error.log
```

**Check Gunicorn Status/Logs:**
```bash
sudo systemctl status mlr
sudo journalctl -u mlr -f
```

**Restart the App (if you fetched new code):**
```bash
cd /var/www/mlr
git pull origin main
sudo systemctl restart mlr
```
