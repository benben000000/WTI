# Webcast Technologies All-in-One Platform

[![License](https://img.shields.io/badge/license-Private-red.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/typescript-5.3.3-blue.svg)](https://www.typescriptlang.org/)

**Author:** Benedict Garcia  
**Version:** 1.0.0  
**Repository:** https://github.com/benben000000/WTI

---

## 🚀 Overview

The Webcast Technologies All-in-One Platform is a comprehensive **GPS tracking, fleet management, logistics, and GIS solution** designed for enterprise clients. This platform consolidates multiple services into a single, scalable, cloud-native application.

### ✨ Key Features

- 🚛 **Fleet Management** - Real-time vehicle tracking, driver management, maintenance scheduling
- 📦 **Logistics & Delivery** - Order management, route optimization, automated dispatch
- 🗺️ **GIS Solutions** - Geospatial analytics, POI management, heat maps (using OpenStreetMap)
- 🔐 **Enterprise Security** - JWT authentication, role-based access control, crypto mining protection
- 📊 **Business Intelligence** - Dashboards, reports, predictive analytics
- 🏢 **Multi-Tenant** - Organization-based isolation and management

### 🆓 Free & Open Source Technologies

- **OpenStreetMap** - Free alternative to Google Maps (no API key required!)
- **Leaflet.js** - Open-source mapping library
- **Nominatim** - Free geocoding service
- **MySQL** - Open-source relational database
- **MongoDB** - Free document database
- **Redis** - Free in-memory cache

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Security Features](#security-features)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **MySQL** >= 8.0
- **MongoDB** >= 4.4 (optional, but recommended)
- **Redis** >= 6.0 (optional, but recommended)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/benben000000/WTI.git
cd WTI
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Database

```bash
# Create MySQL database
mysql -u root -p < database/schema.sql
```

### 4. Configure Environment

```bash
# Copy environment template
cp .env.template .env

# Edit .env with your configuration
# At minimum, set:
# - DB_PASSWORD (your MySQL password)
# - JWT_SECRET (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
```

### 5. Run the Application

```bash
# Development mode (with hot-reload)
npm run dev

# Production mode
npm run build
npm start
```

### 6. Verify Installation

Visit `http://localhost:3000/health` - you should see:

```json
{
  "success": true,
  "message": "Webcast Platform API is running",
  "timestamp": "2025-12-15T05:39:55.000Z",
  "author": "Benedict Garcia"
}
```

---

## 🔧 Configuration

### Required Environment Variables

```env
# Database
DB_PASSWORD=your_mysql_password

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
```

### Optional Services

The platform works perfectly fine with just MySQL, but you can enable additional services:

#### MongoDB (Document Storage)
```env
ENABLE_MONGODB=true
MONGODB_URL=mongodb://localhost:27017
```

#### Redis (Caching)
```env
ENABLE_REDIS=true
REDIS_URL=redis://localhost:6379
```

### Mapping Service

The platform uses **OpenStreetMap** - a free, open-source alternative to Google Maps:

- ✅ **No API key required**
- ✅ **No usage limits**
- ✅ **No costs**
- ✅ **Same features as Google Maps** (geocoding, routing, tiles)

Configuration is already set in `.env.template`:
```env
OSM_TILE_SERVER=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
NOMINATIM_URL=https://nominatim.openstreetmap.org
```

---

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

Server starts on `http://localhost:3000` with hot-reload enabled.

### Production Mode

```bash
npm run build
npm start
```

### Using PM2 (Recommended for Production)

```bash
npm install -g pm2
pm2 start dist/server.js --name webcast-platform
pm2 save
pm2 startup
```

---

## 📚 API Documentation

Full API documentation is available in [`docs/API.md`](docs/API.md).

### Quick Example: Register a User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe",
    "organizationName": "My Company"
  }'
```

### Authentication

All protected endpoints require a Bearer token:

```bash
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🔒 Security Features

### Built-in Protection

✅ **Helmet** - Secure HTTP headers  
✅ **CORS** - Cross-Origin Resource Sharing protection  
✅ **XSS Protection** - Prevents cross-site scripting  
✅ **NoSQL Injection Prevention** - Sanitizes database queries  
✅ **HPP Protection** - Prevents HTTP parameter pollution  
✅ **Rate Limiting** - Prevents brute force attacks  
✅ **CSP** - Content Security Policy to **prevent crypto mining**  
✅ **JWT Authentication** - Secure token-based auth  
✅ **Password Hashing** - bcrypt with 12 salt rounds

### Crypto Mining Protection

The platform includes strict Content Security Policy headers that:
- Block inline scripts
- Prevent web workers
- Disable child frames
- Restrict script sources to trusted domains only

### Rate Limiting

- **General API:** 100 requests per 15 minutes
- **Authentication:** 5 requests per 15 minutes
- **Data Operations:** 20 requests per 15 minutes

---

## 📁 Project Structure

```
WTI/
├── src/
│   ├── server.ts                 # Main entry point
│   ├── routes/
│   │   └── index.ts              # API routes
│   ├── modules/
│   │   └── auth/                 # Authentication module
│   │       ├── auth.controller.ts
│   │       ├── auth.service.ts
│   │       └── auth.routes.ts
│   ├── common/
│   │   ├── middleware/           # Express middleware
│   │   │   ├── auth.ts
│   │   │   ├── error-handler.ts
│   │   │   ├── rate-limiter.ts
│   │   │   ├── request-logger.ts
│   │   │   └── security.ts
│   │   └── utils/
│   │       └── logger.ts
│   └── config/
│       └── database.ts           # Database configuration
├── database/
│   └── schema.sql                # MySQL schema
├── docs/
│   ├── API.md                    # API documentation
│   └── DEPLOYMENT.md             # Deployment guide
├── logs/                         # Application logs
├── dist/                         # Compiled JavaScript
└── README.md
```

---

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Tests with Coverage

```bash
npm test -- --coverage
```

### Linting

```bash
npm run lint
npm run lint:fix
```

### Code Formatting

```bash
npm run format
```

---

## 🚀 Deployment

Full deployment guide available in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

### Quick Deployment with PM2

```bash
npm run build
pm2 start dist/server.js --name webcast-platform
pm2 save
pm2 startup
```

### Docker Deployment

```bash
docker-compose up -d
```

---

## 🤝 Contributing

This is a private project by **Benedict Garcia**. 

For any questions or issues:
- GitHub Issues: https://github.com/benben000000/WTI/issues
- Email: [Contact the author]

---

## 📄 License

**Private License** - All rights reserved by Benedict Garcia.

This software is proprietary and confidential. Unauthorized copying, distribution, or use of this software is strictly prohibited.

---

## 👨‍💻 Author

**Benedict Garcia**  
Webcast Technologies All-in-One Platform  
© 2025 All Rights Reserved

GitHub: [@benben000000](https://github.com/benben000000)

---

## 🙏 Acknowledgments

- **OpenStreetMap** - Free mapping data
- **Leaflet.js** - Open-source mapping library
- **Node.js Community** - Amazing ecosystem
- **TypeScript** - Type safety and developer experience

---

**Built with ❤️ by Benedict Garcia**

---

## 📊 Project Status

- ✅ Phase 1: Foundation (Complete)
- 🚧 Phase 2: Fleet Management Module (In Progress)
- ⏳ Phase 3: Logistics Module (Planned)
- ⏳ Phase 4: GIS Module (Planned)
- ⏳ Phase 5: Advanced Features (Planned)
- ⏳ Phase 6: Polish & Launch (Planned)
