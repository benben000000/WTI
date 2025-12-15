# Webcast Technologies Platform - API Documentation

**Author:** Benedict Garcia  
**Version:** 1.0.0

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer {your-jwt-token}
```

## Rate Limits

- **General API:** 100 requests per 15 minutes
- **Authentication Endpoints:** 5 requests per 15 minutes
- **Data Operations:** 20 requests per 15 minutes

---

## Authentication Endpoints

### Register User

Create a new user account and organization.

**Endpoint:** `POST /api/v1/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "organizationName": "My Company"
}
```

**Validation Rules:**
- `email`: Must be a valid email address
- `password`: Minimum 8 characters
- `name`: Required, non-empty string
- `organizationName`: Required, non-empty string

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com",
      "name": "John Doe",
      "organizationId": "org-uuid",
      "role": "admin",
      "createdAt": "2025-12-15T05:25:17.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `409 Conflict`: User with email already exists
- `429 Too Many Requests`: Rate limit exceeded

---

### Login

Authenticate a user and receive access tokens.

**Endpoint:** `POST /api/v1/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com",
      "name": "John Doe",
      "organizationId": "org-uuid",
      "role": "admin",
      "createdAt": "2025-12-15T05:25:17.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Invalid email or password
- `429 Too Many Requests`: Rate limit exceeded

---

### Get Current User

Retrieve the authenticated user's profile.

**Endpoint:** `GET /api/v1/auth/me`

**Headers:**
```
Authorization: Bearer {access-token}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "email": "user@example.com",
    "name": "John Doe",
    "organizationId": "org-uuid",
    "role": "admin",
    "createdAt": "2025-12-15T05:25:17.000Z"
  }
}
```

**Error Responses:**
- `401 Unauthorized`: No token provided or invalid token
- `404 Not Found`: User not found

---

### Logout

Logout the current user.

**Endpoint:** `POST /api/v1/auth/logout`

**Headers:**
```
Authorization: Bearer {access-token}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

**Error Responses:**
- `401 Unauthorized`: No token provided or invalid token

---

### Refresh Token

Refresh the access token using a refresh token.

**Endpoint:** `POST /api/v1/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "new-access-token",
    "refreshToken": "new-refresh-token"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Refresh token is required
- `401 Unauthorized`: Invalid refresh token
- `501 Not Implemented`: Feature not yet implemented

---

## Error Response Format

All error responses follow this standard format:

```json
{
  "success": false,
  "error": "Error message describing what went wrong"
}
```

### HTTP Status Codes

- `200 OK`: Request succeeded
- `201 Created`: Resource created successfully
- `204 No Content`: Request succeeded with no response body
- `400 Bad Request`: Invalid request data or validation error
- `401 Unauthorized`: Authentication required or invalid credentials
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource already exists
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error
- `501 Not Implemented`: Feature not yet implemented

---

## Security Headers

All responses include the following security headers:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `Content-Security-Policy`: Strict CSP to prevent crypto mining
- `Permissions-Policy`: Blocks geolocation, microphone, camera
- `Cache-Control: no-store, no-cache, must-revalidate, private`

---

## Future Endpoints

The following endpoints are planned for future releases:

### Fleet Management
- `GET /api/v1/vehicles` - List all vehicles
- `POST /api/v1/vehicles` - Create a new vehicle
- `GET /api/v1/vehicles/:id` - Get vehicle details
- `PUT /api/v1/vehicles/:id` - Update vehicle
- `DELETE /api/v1/vehicles/:id` - Delete vehicle
- `GET /api/v1/vehicles/:id/location` - Get real-time location

### Drivers
- `GET /api/v1/drivers` - List all drivers
- `POST /api/v1/drivers` - Create a new driver
- `GET /api/v1/drivers/:id` - Get driver details
- `PUT /api/v1/drivers/:id` - Update driver
- `DELETE /api/v1/drivers/:id` - Delete driver

### Geofences
- `GET /api/v1/geofences` - List all geofences
- `POST /api/v1/geofences` - Create a new geofence
- `GET /api/v1/geofences/:id` - Get geofence details
- `PUT /api/v1/geofences/:id` - Update geofence
- `DELETE /api/v1/geofences/:id` - Delete geofence

### Orders & Logistics
- `GET /api/v1/orders` - List all orders
- `POST /api/v1/orders` - Create a new order
- `GET /api/v1/orders/:id` - Get order details
- `PUT /api/v1/orders/:id` - Update order
- `DELETE /api/v1/orders/:id` - Delete order
- `GET /api/v1/orders/:id/tracking` - Track order delivery

### GIS & POIs
- `GET /api/v1/pois` - List all points of interest
- `POST /api/v1/pois` - Create a new POI
- `GET /api/v1/pois/:id` - Get POI details
- `PUT /api/v1/pois/:id` - Update POI
- `DELETE /api/v1/pois/:id` - Delete POI

---

**Documentation maintained by Benedict Garcia**  
**Last updated:** December 15, 2025
