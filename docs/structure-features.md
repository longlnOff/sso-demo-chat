# Keycloak SSO Multi-Product Architecture Guide

## Proof of Concept: Multi-Product SSO with Keycloak

### System Architecture Overview

**Setup Components:**
- Keycloak Server (Identity Provider)
- Product A (Frontend App on port 3001)
- Product B (Frontend App on port 3002)
- Both products configured as separate Keycloak clients

### Keycloak Configuration

**Realm Setup:**
- Create realm: `demo-ecosystem`
- Configure session settings for cross-app SSO

**Client Configuration:**
```
Product A Client:
- Client ID: product-a
- Root URL: http://localhost:3001
- Valid Redirect URIs: http://localhost:3001/*
- Web Origins: http://localhost:3001

Product B Client:
- Client ID: product-b  
- Root URL: http://localhost:3002
- Valid Redirect URIs: http://localhost:3002/*
- Web Origins: http://localhost:3002
```

## Product A Implementation

**Project Structure:**
```
product-a/
├── index.html
├── app.js
├── keycloak.json
└── package.json
```

**Key Features:**
- Display "This is Product A" with user information
- Navigation button to Product B
- Keycloak integration for authentication
- Token management and user profile display

## Product B Implementation

**Project Structure:**
```
product-b/
├── index.html
├── app.js
├── keycloak.json
└── package.json
```

**Key Features:**
- Display "This is Product B" with user information
- Navigation button back to Product A
- Same Keycloak realm integration
- Automatic SSO validation

## User Flow Demonstration

### 1. Initial Access
- User visits Product A
- Redirected to Keycloak login
- After authentication, sees Product A homepage with user info

### 2. Cross-Product Navigation
- User clicks "Go to Product B" button
- Seamless redirect to Product B (no login prompt)
- Product B displays homepage with same user info

### 3. Return Navigation
- User clicks "Go to Product A" from Product B
- Seamless redirect back to Product A
- No re-authentication required

## Technical Implementation Strategy

### Authentication Flow
- Each product initializes Keycloak adapter
- Check SSO status on application load
- Handle cross-product redirects with existing session
- Display user information from Keycloak token

### Session Management
- Keycloak maintains master session
- Products validate session on startup
- Silent token refresh prevents interruption
- Logout from any product terminates all sessions

## Development Setup Process

### 1. Keycloak Setup
- Run Keycloak locally or use cloud instance
- Create realm and configure clients
- Set up test user accounts

### 2. Product Deployment
- Run Product A on localhost:3001
- Run Product B on localhost:3002
- Configure each with respective Keycloak client settings

### 3. Testing Workflow
- Access Product A, complete login
- Navigate to Product B (should be seamless)
- Verify user info displays correctly in both
- Test logout from either product

## Expected Results

**Successful Demo Shows:**
- Single login grants access to both products
- User information consistent across products
- No authentication prompts during navigation
- Clean logout terminates access to both products

---

# Token Refresh Strategy: Frontend vs Backend

## Recommended Approach: Frontend Auto-Refresh with Backend Fallback

### Why Frontend Auto-Refresh is Preferred

**User Experience Benefits:**
- Seamless navigation without interruption
- No unexpected redirects during user actions
- Faster response times for UI interactions
- Maintains application state during refresh

**Technical Advantages:**
- Keycloak JavaScript adapter handles refresh automatically
- Built-in silent refresh capabilities
- Less server load from refresh requests
- Real-time session status awareness

## Implementation Strategy

### Frontend Auto-Refresh (Primary)

**Keycloak Adapter Configuration:**
```javascript
// Auto-refresh settings
keycloak.init({
  onLoad: 'check-sso',
  checkLoginIframe: true,
  checkLoginIframeInterval: 5, // Check every 5 seconds
  enableLogging: true
});

// Automatic token refresh before expiration
keycloak.onTokenExpired = () => {
  keycloak.updateToken(30) // Refresh if expires in 30 seconds
    .then(refreshed => {
      if (refreshed) {
        console.log('Token refreshed');
      } else {
        console.log('Token still valid');
      }
    })
    .catch(() => {
      console.log('Failed to refresh token');
      keycloak.login(); // Redirect to login
    });
};
```

### Backend Validation (Secondary)

**API Request Handling:**
- Backend validates token on each request
- Returns 401 if token invalid/expired
- Frontend handles 401 by attempting refresh
- If refresh fails, redirect to login

## When Backend Refresh Makes Sense

**Specific Scenarios:**
- Long-running background processes
- Server-side API calls between services
- Batch operations or scheduled tasks
- When frontend is not available

**Service-to-Service Communication:**
- Backend services calling other backend services
- Scheduled jobs accessing protected resources
- Server-side data synchronization

## Hybrid Implementation Pattern

### Frontend Flow:
```
User Action → Check Token Validity → 
If Near Expiry: Auto-refresh → 
If Refresh Success: Continue →
If Refresh Fails: Redirect to Login
```

### Backend Flow:
```
API Request → Validate Token →
If Invalid: Return 401 →
Frontend Handles 401 → Attempt Refresh →
Retry Request or Redirect to Login
```

## Configuration Recommendations

**Frontend Settings:**
- Enable automatic token refresh
- Set refresh threshold (30-60 seconds before expiry)
- Handle refresh failures gracefully
- Monitor session status continuously

**Backend Settings:**
- Validate tokens on every request
- Use short-lived access tokens (5-15 minutes)
- Implement proper 401 error responses
- Don't store or refresh tokens on backend

## Benefits of This Approach

**For Users:**
- Uninterrupted experience across products
- No unexpected login prompts
- Seamless cross-product navigation

**For System:**
- Reduced server load from refresh requests
- Better security with short-lived tokens
- Centralized session management through Keycloak
- Scalable across multiple products

---

# Token Refresh Strategy: Direct Frontend vs Backend Proxy

## Recommended Approach: Direct Frontend to Keycloak

**Frontend should refresh tokens directly with Keycloak**, not through your backend.

### Why Direct Frontend Refresh is Better

#### Security Advantages
- **Principle of Least Privilege**: Backend doesn't need refresh token access
- **Reduced Attack Surface**: Fewer systems handling sensitive tokens
- **Token Isolation**: Refresh tokens never leave client-server boundary
- **Keycloak Design**: Built specifically for client-side token management

#### Performance Benefits
- **Fewer Network Hops**: Direct client-to-Keycloak communication
- **Reduced Latency**: No backend proxy delay
- **Lower Server Load**: Backend doesn't handle token operations
- **Better Scalability**: Distributed token refresh load

#### Architectural Alignment
- **Standard OAuth Flow**: Follows OAuth 2.0 best practices
- **Keycloak Native**: Uses Keycloak's intended architecture
- **Stateless Backend**: Keeps your backend truly stateless
- **Client Responsibility**: Token management belongs to client

### How It Works

**Direct Frontend Flow:**
```
Frontend → Keycloak (refresh request) → New tokens returned → Frontend stores tokens
```

**Avoid This Pattern:**
```
Frontend → Backend → Keycloak → Backend → Frontend
(Unnecessary complexity and security risk)
```

## Implementation Pattern

**Frontend Handles:**
- Token expiry detection
- Direct refresh calls to Keycloak
- Token storage and management
- Refresh failure handling

**Backend Handles:**
- Token validation only
- Resource protection
- API request processing
- Authorization decisions

## Token Storage Strategy

**Secure Client-Side Storage:**
- Access tokens: Memory only
- Refresh tokens: Secure HTTP-only cookies (set by Keycloak)
- Session state: Browser session storage

**What Backend Should NOT Store:**
- User refresh tokens
- User access tokens
- User session state

## Exception Scenarios

**When Backend Refresh Makes Sense:**
- Server-to-server communication
- Backend services calling other APIs
- Scheduled background jobs
- Service account operations

*These are different tokens* - not user tokens, but service account tokens for backend operations.

## Security Best Practices

**Frontend Security:**
- Never store refresh tokens in localStorage
- Use Keycloak's secure cookie handling
- Implement proper CORS policies
- Handle token refresh failures gracefully

**Backend Security:**
- Validate every incoming request token
- Don't trust frontend token state
- Implement proper authorization logic
- Use stateless validation

## Benefits Summary

**Direct Frontend Refresh:**
- ✅ Better security posture
- ✅ Improved performance
- ✅ Follows OAuth standards
- ✅ Reduces backend complexity
- ✅ Scales better

**Backend Proxy Refresh:**
- ❌ Additional security risk
- ❌ Performance overhead
- ❌ More complex architecture
- ❌ Against OAuth best practices
- ❌ Unnecessary coupling

---

# Summary: Token Management Architecture

## Backend Responsibilities
- **Token Introspection**: Validate access tokens on protected API endpoints
- **Authorization**: Check user permissions for requested resources
- **Resource Protection**: Return 401 for invalid/expired tokens
- **Nothing else token-related**

## Frontend Responsibilities
- **Expiry Detection**: Monitor token expiration times
- **Auto-Refresh**: Request new access + refresh tokens from Keycloak
- **Session Management**: Handle authentication state across products
- **User Experience**: Seamless navigation without login interruptions

## Clean Separation of Concerns

**Backend = Security Enforcement**
- Validates every API request
- Protects resources
- Stateless operation

**Frontend = Session Management**
- Handles token lifecycle
- Manages user experience
- Direct communication with Keycloak

## Benefits of This Architecture

- **Security**: Backend validates independently, never trusts frontend
- **Performance**: Direct frontend-to-Keycloak communication
- **Scalability**: Distributed token refresh load
- **Simplicity**: Each layer has single, clear responsibility
- **Standards Compliance**: Follows OAuth 2.0 best practices

## Flow Summary

1. **Frontend**: Detects token near expiry
2. **Frontend**: Calls Keycloak directly for refresh
3. **Frontend**: Stores new tokens
4. **Frontend**: Continues API calls with new access token
5. **Backend**: Validates each request independently
6. **Backend**: Never involved in token refresh process

This is the **ideal architecture** for SSO systems with Keycloak - secure, performant, and maintainable.
