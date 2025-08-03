# Chat Backend Service

FastAPI backend service for AI chat with OpenAI integration and Keycloak token verification.

## Features

- **Token Verification**: Validates Keycloak JWT tokens before processing requests
- **OpenAI Integration**: Uses GPT-3.5-turbo for chat completions
- **Chat History**: Maintains conversation context
- **Error Handling**: Comprehensive error handling and logging
- **CORS Support**: Configured for frontend integration

## Quick Start

### 1. Install Dependencies
```bash
cd chat-backend
pip install -r requirements.txt
```

### 2. Configuration
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

Edit `.env`:
```env
OPENAI_API_KEY=your_openai_api_key_here
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=demo-ecosystem
KEYCLOAK_CLIENT_ID=chat-backend
API_HOST=127.0.0.1
API_PORT=8000
```

### 3. Create Keycloak Client (Optional)
If you want to use client credentials for token verification:
1. Go to Keycloak Admin Console
2. Create client: `chat-backend`
3. Client authentication: ON
4. Service accounts roles: ON
5. Add client secret to `.env`

### 4. Start the Service
```bash
python run.py
```

The service will be available at: http://localhost:8000

## API Endpoints

### POST /api/v1/chat
Chat with AI assistant
- **Headers**: `Authorization: Bearer <keycloak_token>`
- **Body**:
```json
{
  "message": "Hello, how are you?",
  "history": [
    {"role": "user", "content": "Previous message"},
    {"role": "assistant", "content": "Previous response"}
  ],
  "system_prompt": "You are a helpful assistant.",
  "temperature": 0.7,
  "max_tokens": 1000
}
```

### GET /api/v1/health
Health check endpoint

### GET /api/v1/protected
Test token verification

## Frontend Integration

The frontend automatically:
1. **Sends tokens**: Includes Keycloak token in Authorization header
2. **Handles token refresh**: Updates token before API calls if needed
3. **Manages chat history**: Maintains conversation context
4. **Error handling**: Shows user-friendly error messages

## Token Verification Flow

1. **Extract token** from Authorization header
2. **Verify with Keycloak** using token introspection endpoint
3. **Check token status** (active/inactive)
4. **Extract user info** from token claims
5. **Process request** if token is valid

## Architecture

```
Frontend (Product A/B) 
    ↓ (Bearer Token)
FastAPI Middleware
    ↓ (Token Verification)
Keycloak
    ↓ (User Info)
Chat Endpoint
    ↓ (API Call)
OpenAI GPT-3.5-turbo
```

## Error Handling

- **401 Unauthorized**: Invalid or expired token
- **500 Internal Server Error**: OpenAI API errors or server issues
- **Automatic retry**: Frontend retries with refreshed token on 401

## Development

### Project Structure
```
chat-backend/
├── src/
│   ├── config/          # Configuration settings
│   ├── middleware/      # Authentication middleware
│   ├── models/          # Pydantic models
│   ├── routes/          # API endpoints
│   └── main.py          # FastAPI app
├── requirements.txt     # Dependencies
├── run.py              # Application runner
└── .env.example        # Environment template
```

### Adding New Features
1. Define models in `src/models/`
2. Create routes in `src/routes/`
3. Add middleware in `src/middleware/`
4. Update configuration in `src/config/`

### Testing
```bash
# Test token verification
curl -H "Authorization: Bearer <token>" http://localhost:8000/api/v1/protected

# Test chat endpoint
curl -X POST http://localhost:8000/api/v1/chat \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!"}'
```