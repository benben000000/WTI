# Deployment Guide

**Author:** Benedict Garcia  
**Platform:** Webcast Technologies All-in-One Platform

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Database Setup](#database-setup)
- [Application Deployment](#application-deployment)
- [Using PM2](#using-pm2)
- [Docker Deployment](#docker-deployment)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Server Requirements

- **Operating System:** Linux (Ubuntu 20.04+ recommended) or Windows Server
- **Node.js:** 18.x or higher
- **MySQL:** 8.0 or higher
- **RAM:** Minimum 2GB (4GB+ recommended)
- **Storage:** Minimum 20GB
- **Network:** Public IP address or domain name

### Optional Services

- **MongoDB:** 4.4 or higher (for document storage)
- **Redis:** 6.0 or higher (for caching)
- **Nginx:** For reverse proxy and SSL termination

## Environment Setup

### 1. Install Node.js

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### 2. Install MySQL

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install mysql-server

# Secure MySQL installation
sudo mysql_secure_installation

# Verify installation
mysql --version
```

### 3. Clone Repository

```bash
git clone https://github.com/yourusername/webcast-platform.git
cd webcast-platform
```

### 4. Install Dependencies

```bash
npm install
```

## Database Setup

### 1. Create Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE webcast_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Create user (optional)
CREATE USER 'webcast_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON webcast_platform.* TO 'webcast_user'@'localhost';
FLUSH PRIVILEGES;

# Exit MySQL
EXIT;
```

### 2. Import Schema

```bash
mysql -u root -p webcast_platform < database/schema.sql
```

### 3. Verify Tables

```bash
mysql -u root -p webcast_platform -e "SHOW TABLES;"
```

## Application Deployment

### 1. Configure Environment Variables

```bash
# Copy environment template
cp .env.template .env

# Edit environment file
nano .env
```

**Required Environment Variables:**

```env
NODE_ENV=production
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=webcast_user
DB_PASSWORD=your_secure_password
DB_NAME=webcast_platform

# JWT
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Security
ALLOWED_ORIGINS=https://yourdomain.com

# Logging
LOG_LEVEL=info
```

> **⚠️ IMPORTANT:** Generate a strong JWT_SECRET:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### 2. Build Application

```bash
npm run build
```

### 3. Test Production Build

```bash
npm start
```

Visit `http://localhost:3000/health` to verify the server is running.

## Using PM2

PM2 is a production process manager for Node.js applications.

### 1. Install PM2

```bash
sudo npm install -g pm2
```

### 2. Start Application

```bash
pm2 start dist/server.js --name webcast-platform
```

### 3. Configure PM2

```bash
# Save PM2 configuration
pm2 save

# Set PM2 to start on boot
pm2 startup

# Follow the instructions provided by the command above
```

### 4. PM2 Commands

```bash
# View logs
pm2 logs webcast-platform

# Monitor application
pm2 monit

# Restart application
pm2 restart webcast-platform

# Stop application
pm2 stop webcast-platform

# Delete application from PM2
pm2 delete webcast-platform

# List all applications
pm2 list
```

## Docker Deployment

### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

### 2. Create docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=mysql
      - DB_USER=webcast_user
      - DB_PASSWORD=your_secure_password
      - DB_NAME=webcast_platform
    depends_on:
      - mysql
    restart: unless-stopped

  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=root_password
      - MYSQL_DATABASE=webcast_platform
      - MYSQL_USER=webcast_user
      - MYSQL_PASSWORD=your_secure_password
    volumes:
      - mysql_data:/var/lib/mysql
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    restart: unless-stopped

volumes:
  mysql_data:
```

### 3. Build and Run

```bash
# Build and start containers
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

## Nginx Reverse Proxy

### 1. Install Nginx

```bash
sudo apt-get install nginx
```

### 2. Configure Nginx

Create `/etc/nginx/sites-available/webcast-platform`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. Enable Site

```bash
sudo ln -s /etc/nginx/sites-available/webcast-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 4. SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal is configured automatically
```

## Monitoring

### Application Logs

```bash
# PM2 logs
pm2 logs webcast-platform

# Application logs (if using file logging)
tail -f logs/combined.log
tail -f logs/error.log
```

### System Monitoring

```bash
# CPU and Memory usage
pm2 monit

# System resources
htop
```

### Database Monitoring

```bash
# MySQL status
mysql -u root -p -e "SHOW PROCESSLIST;"
mysql -u root -p -e "SHOW STATUS;"
```

## Troubleshooting

### Application Won't Start

1. Check logs: `pm2 logs webcast-platform`
2. Verify environment variables: `cat .env`
3. Test database connection: `mysql -u webcast_user -p webcast_platform`
4. Check port availability: `netstat -tulpn | grep 3000`

### Database Connection Errors

1. Verify MySQL is running: `sudo systemctl status mysql`
2. Check database credentials in `.env`
3. Test connection: `mysql -u webcast_user -p -h localhost`
4. Check firewall rules

### High Memory Usage

1. Monitor with `pm2 monit`
2. Check for memory leaks in logs
3. Restart application: `pm2 restart webcast-platform`
4. Consider increasing server RAM

### Performance Issues

1. Enable caching (Redis)
2. Optimize database queries
3. Use CDN for static assets
4. Enable Nginx caching
5. Scale horizontally with load balancer

## Security Checklist

- [ ] Strong JWT_SECRET configured
- [ ] Database user has limited permissions
- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] SSL certificate installed
- [ ] Regular backups configured
- [ ] Monitoring and alerting set up
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Regular security updates applied

## Backup Strategy

### Database Backup

```bash
# Create backup script
cat > /usr/local/bin/backup-webcast.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/webcast"
mkdir -p $BACKUP_DIR

mysqldump -u webcast_user -p'your_password' webcast_platform > $BACKUP_DIR/webcast_$DATE.sql
gzip $BACKUP_DIR/webcast_$DATE.sql

# Keep only last 7 days of backups
find $BACKUP_DIR -name "webcast_*.sql.gz" -mtime +7 -delete
EOF

chmod +x /usr/local/bin/backup-webcast.sh

# Add to crontab (daily at 2 AM)
echo "0 2 * * * /usr/local/bin/backup-webcast.sh" | crontab -
```

---

**Deployment Guide maintained by Benedict Garcia**  
**Last updated:** December 15, 2025
