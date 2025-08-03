# Social Login Configuration Guide

This guide shows how to add Google, GitHub, and LinkedIn social login to your Keycloak SSO demo.

## Overview

Social login allows users to authenticate using their existing accounts from major providers. Keycloak acts as an intermediary, receiving tokens from social providers and creating local user sessions.

## Prerequisites

1. Keycloak running with `demo-ecosystem` realm configured
2. Valid domain or localhost setup for OAuth callbacks
3. Developer accounts with Google, GitHub, and LinkedIn

---

## 1. Google OAuth Setup

### Step 1: Create Google OAuth Application

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API:
   - Navigate to "APIs & Services" → "Library"
   - Search for "Google+ API" and enable it
4. Create OAuth credentials:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Application type: "Web application"
   - Name: "Keycloak SSO Demo"
   - Authorized redirect URIs: `http://localhost:8080/realms/demo-ecosystem/broker/google/endpoint`
   - Click "Create"
5. Note down the **Client ID** and **Client Secret**

### Step 2: Configure Google in Keycloak

1. Open Keycloak Admin Console (http://localhost:8080/admin)
2. Select `demo-ecosystem` realm
3. Go to "Identity providers" → "Add provider" → "Google"
4. Configure:
   - **Client ID**: [Your Google Client ID]
   - **Client Secret**: [Your Google Client Secret]
   - **Default Scopes**: `openid profile email`
   - **Store tokens**: ON
   - **Stored tokens readable**: ON
   - **Trust email**: ON
   - **Account linking only**: OFF
5. Click "Save"

---

## 2. GitHub OAuth Setup

### Step 1: Create GitHub OAuth App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Configure:
   - **Application name**: "Keycloak SSO Demo"
   - **Homepage URL**: `http://localhost:3001`
   - **Authorization callback URL**: `http://localhost:8080/realms/demo-ecosystem/broker/github/endpoint`
4. Click "Register application"
5. Generate a client secret
6. Note down the **Client ID** and **Client Secret**

### Step 2: Configure GitHub in Keycloak

1. In Keycloak Admin Console, go to "Identity providers"
2. Click "Add provider" → "GitHub"
3. Configure:
   - **Client ID**: [Your GitHub Client ID]
   - **Client Secret**: [Your GitHub Client Secret]
   - **Default Scopes**: `user:email`
   - **Store tokens**: ON
   - **Stored tokens readable**: ON
   - **Trust email**: ON
4. Click "Save"

---

## 3. LinkedIn OAuth Setup

### Step 1: Create LinkedIn App

1. Go to [LinkedIn Developer Portal](https://www.linkedin.com/developers/)
2. Click "Create app"
3. Configure:
   - **App name**: "Keycloak SSO Demo"
   - **LinkedIn Page**: [Select or create a company page]
   - **App logo**: [Upload a logo]
   - **Privacy policy URL**: `http://localhost:3001/privacy` (optional)
4. In the "Auth" tab:
   - Add redirect URL: `http://localhost:8080/realms/demo-ecosystem/broker/linkedin-openid-connect/endpoint`
   - Request "Sign In with LinkedIn" product
5. Note down the **Client ID** and **Client Secret**

### Step 2: Configure LinkedIn in Keycloak

1. In Keycloak Admin Console, go to "Identity providers"
2. Click "Add provider" → "LinkedIn OpenID Connect"
3. Configure:
   - **Client ID**: [Your LinkedIn Client ID]
   - **Client Secret**: [Your LinkedIn Client Secret]
   - **Default Scopes**: `openid profile email`
   - **Store tokens**: ON
   - **Trust email**: ON
4. Click "Save"

---

## 4. Configure User Attribute Mapping

For each identity provider, configure attribute mapping to ensure user data is properly synchronized:

### For All Providers:
1. Go to Identity provider → "Mappers" tab
2. Create mappers for:
   - **Email**: `email` → `email`
   - **First Name**: `given_name` → `firstName` 
   - **Last Name**: `family_name` → `lastName`
   - **Username**: `preferred_username` → `username`

### Example Mapper Configuration:
- **Name**: Email
- **Mapper Type**: Attribute Importer
- **Social Profile JSON Field Path**: email
- **User Attribute Name**: email

---

## 5. Test Social Login

1. Start your applications:
   ```bash
   docker-compose up -d  # Keycloak
   cd product-a && npm start  # Product A
   ```

2. Visit http://localhost:3001

3. Click "Login" - you should now see social login options:
   - "Sign in with Google"
   - "Sign in with GitHub" 
   - "Sign in with LinkedIn"

4. Test each provider to ensure proper authentication flow

---

## 6. Troubleshooting

### Common Issues:

**Redirect URI Mismatch:**
- Ensure callback URLs in provider apps match Keycloak exactly
- Format: `http://localhost:8080/realms/demo-ecosystem/broker/{provider}/endpoint`

**Missing Email:**
- Enable "Trust email" in Keycloak provider settings
- Check scopes include email permissions
- Verify email is verified in the social provider

**User Creation Issues:**
- Check "Account linking only" is disabled
- Verify "Store tokens" is enabled
- Review Keycloak logs for specific errors

### Useful Commands:
```bash
# View Keycloak logs
docker-compose logs keycloak

# Restart Keycloak after configuration changes
docker-compose restart keycloak
```

---

## Security Considerations

1. **Production Setup:**
   - Use HTTPS for all redirect URLs
   - Store client secrets securely
   - Configure proper CORS policies

2. **Token Management:**
   - Set appropriate token lifespans
   - Enable token refresh for long sessions
   - Monitor for suspicious login patterns

3. **User Data:**
   - Review what data each provider shares
   - Implement proper data retention policies
   - Ensure GDPR compliance if applicable