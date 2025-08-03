# SSO Demo with Keycloak

A complete Single Sign-On (SSO) demonstration with Keycloak, featuring multiple products and AI chat integration.
- Note all related documents placed in the `docs/` directory.

## 🚀 Quick Start (Docker - Recommended)

### 1. Prerequisites
- Docker and Docker Compose installed
- OpenAI API key (optional, for chat functionality)

### 2. Setup Environment
```bash
# Clone or navigate to the project directory
cd sso-demo

# Configure OpenAI API key (optional)
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
```

### 3. Start All Services
```bash
# Start everything with one command
docker-compose up -d

# Check status
docker-compose ps
```

### 4. Access the Applications
- **Keycloak Admin**: http://localhost:8080/admin (admin/password)
- **Product A**: http://localhost:3001 (with chat)
- **Product B**: http://localhost:3002
- **Chat Backend API**: http://localhost:8000

### 5. Configure Keycloak (First Time Only)
1. **Basic Setup**: Follow `keycloak-setup.md` for realm and client configuration
2. **Social Login** (Optional): Follow `social-login-setup.md` to add Google, GitHub, LinkedIn login

### 6. Test SSO Flow
1. Visit http://localhost:3001 (Product A)
2. Login when prompted
3. **Test Chat**: Try the AI chat feature (requires OpenAI API key)
4. Click "Go to Product B" - should redirect without login
5. Click "Go to Product A" - should redirect without login
6. Logout from either product terminates both sessions

---

## 🛠️ Manual Setup (Development)

If you prefer to run services individually:

### 1. Start Keycloak Only
```bash
docker-compose up -d postgresql keycloak
```

### 2. Start Chat Backend
```bash
cd chat-backend
pip install -r requirements.txt
cp .env.example .env  # Configure OPENAI_API_KEY
python run.py
```

### 3. Start Frontend Products
```bash
# Terminal 1: Product A
cd product-a && npm install && npm start

# Terminal 2: Product B  
cd product-b && npm install && npm start
```

## Project Structure
```
sso-demo/
├── docker-compose.yaml     # Complete multi-service setup
├── .env.example           # Environment configuration
├── product-a/             # Frontend app with chat (port 3001)
│   ├── Dockerfile
│   ├── index.html
│   ├── app.js             # Keycloak + chat integration
│   ├── keycloak.json      # Keycloak client config
│   ├── server.js          # Express server
│   └── package.json
├── product-b/             # Second frontend app (port 3002)
│   ├── Dockerfile
│   ├── index.html
│   ├── app.js             # Keycloak integration
│   ├── keycloak.json      # Keycloak client config
│   ├── server.js          # Express server
│   └── package.json
├── chat-backend/          # FastAPI chat service (port 8000)
│   ├── Dockerfile
│   ├── src/               # Source code
│   ├── requirements.txt   # Python dependencies
│   └── README.md
└── docs/
    ├── keycloak-setup.md      # Keycloak configuration
    └── social-login-setup.md  # Social providers setup
```

## 🐳 Docker Services

The docker-compose setup includes:

- **PostgreSQL** (port 5432) - Keycloak database
- **Keycloak** (port 8080) - Identity provider
- **Product A** (port 3001) - Frontend with chat
- **Product B** (port 3002) - Frontend application  
- **Chat Backend** (port 8000) - FastAPI service

All services use **host networking** for easy access and development.

## 🔧 Useful Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# View status
docker-compose ps

# Stop and remove everything (including volumes)
docker-compose down -v
```

## Key Features
- **Single Sign-On**: Login once, access both products
- **Social Login**: Google, GitHub, LinkedIn authentication
- **AI Chat Integration**: OpenAI-powered chat with token verification
- **Token Auto-Refresh**: Seamless session management
- **Cross-Product Navigation**: No re-authentication required
- **Unified Logout**: Logout from any product terminates all sessions

## Configuration Guides
- `docs/keycloak-setup.md` - Basic Keycloak realm and client setup
- `docs/social-login-setup.md` - Google, GitHub, LinkedIn integration
- `chat-backend/README.md` - FastAPI chat service setup

## 📚 Complete Documentation
- `docs/README.md` - Documentation overview and index
- `docs/business-analysis.md` - Business requirements and system analysis
- `docs/development-process.md` - Development methodology and implementation plan
- `docs/testing-plan.md` - Comprehensive testing strategy and quality assurance
