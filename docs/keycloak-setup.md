# Keycloak Configuration Guide

## Step-by-Step Setup

### 1. Start Keycloak
```bash
docker-compose up -d
```

### 2. Access Admin Console
- URL: http://localhost:8080/admin
- Username: `admin`
- Password: `password`

### 3. Create Realm
1. Click on "Create Realm"
2. Realm name: `demo-ecosystem`
3. Click "Create"

### 4. Create Clients

#### Product A Client
1. Go to "Clients" → "Create client"
2. **Client ID**: `product-a`
3. **Client type**: OpenID Connect
4. Click "Next"
5. **Client authentication**: OFF (public client)
6. Click "Next"
7. **Root URL**: `http://localhost:3001`
8. **Home URL**: `http://localhost:3001`
9. **Valid redirect URIs**: `http://localhost:3001/*`
10. **Valid post logout redirect URIs**: `http://localhost:3001/*`
11. **Web origins**: `http://localhost:3001`
12. Click "Save"

#### Product B Client
1. Go to "Clients" → "Create client"
2. **Client ID**: `product-b`
3. **Client type**: OpenID Connect
4. Click "Next"
5. **Client authentication**: OFF (public client)
6. Click "Next"
7. **Root URL**: `http://localhost:3002`
8. **Home URL**: `http://localhost:3002`
9. **Valid redirect URIs**: `http://localhost:3002/*`
10. **Valid post logout redirect URIs**: `http://localhost:3002/*`
11. **Web origins**: `http://localhost:3002`
12. Click "Save"

### 5. Create Test User
1. Go to "Users" → "Add user"
2. **Username**: `testuser`
3. **Email**: `test@example.com`
4. **First name**: `Test`
5. **Last name**: `User`
6. **Email verified**: ON
7. Click "Create"
8. Go to "Credentials" tab
9. Click "Set password"
10. **Password**: `password`
11. **Temporary**: OFF
12. Click "Save"

### 6. Configure Session Settings (Optional)
1. Go to "Realm settings" → "Sessions"
2. **SSO Session Idle**: 30 minutes
3. **SSO Session Max**: 10 hours
4. **Access Token Lifespan**: 5 minutes
5. **Refresh Token Lifespan**: 30 minutes
6. Click "Save"

## Test the Configuration
1. Start both products (see README.md)
2. Visit http://localhost:3001
3. Login with `testuser`/`password`
4. Navigate between products to verify SSO