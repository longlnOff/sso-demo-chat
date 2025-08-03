let keycloak;

async function initKeycloak() {
    try {
        keycloak = new Keycloak('/keycloak.json');
        
        const authenticated = await keycloak.init({
            onLoad: 'check-sso',
            checkLoginIframe: true,
            checkLoginIframeInterval: 5,
            enableLogging: true
        });

        document.getElementById('loading').style.display = 'none';

        if (authenticated) {
            showAuthenticated();
            setupTokenRefresh();
        } else {
            showUnauthenticated();
        }
    } catch (error) {
        console.error('Failed to initialize Keycloak:', error);
        document.getElementById('loading').textContent = 'Failed to initialize authentication';
    }
}

function showAuthenticated() {
    document.getElementById('authenticated').style.display = 'block';
    document.getElementById('unauthenticated').style.display = 'none';
    
    const tokenParsed = keycloak.tokenParsed;
    document.getElementById('username').textContent = tokenParsed.preferred_username || 'N/A';
    document.getElementById('email').textContent = tokenParsed.email || 'N/A';
    document.getElementById('firstName').textContent = tokenParsed.given_name || 'N/A';
    document.getElementById('lastName').textContent = tokenParsed.family_name || 'N/A';
    
    const roles = keycloak.realmAccess?.roles || [];
    document.getElementById('roles').textContent = roles.join(', ') || 'N/A';
    
    console.log('Product A: User authenticated successfully');
    console.log('Token info:', tokenParsed);
}

function showUnauthenticated() {
    document.getElementById('authenticated').style.display = 'none';
    document.getElementById('unauthenticated').style.display = 'block';
}

function setupTokenRefresh() {
    keycloak.onTokenExpired = () => {
        console.log('Product A: Token expired, attempting refresh...');
        keycloak.updateToken(30)
            .then(refreshed => {
                if (refreshed) {
                    console.log('Product A: Token refreshed successfully');
                } else {
                    console.log('Product A: Token still valid');
                }
            })
            .catch(error => {
                console.error('Product A: Failed to refresh token:', error);
                keycloak.login();
            });
    };
}

function login() {
    keycloak.login();
}

function logout() {
    keycloak.logout({
        redirectUri: window.location.origin
    });
}

// Chat functionality
const CHAT_API_URL = 'http://localhost:8000/api/v1/chat';
let chatHistory = [];

async function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    // Disable input and button during request
    chatInput.disabled = true;
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';
    
    // Add user message to chat
    addMessageToChat('user', message);
    chatInput.value = '';
    
    try {
        // Ensure token is valid before making API call
        await keycloak.updateToken(30);
        
        const response = await fetch(CHAT_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${keycloak.token}`
            },
            body: JSON.stringify({
                message: message,
                history: chatHistory,
                system_prompt: "You are a helpful assistant in a SSO demo application.",
                temperature: 0.7,
                max_tokens: 1000
            })
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                console.log('Token expired, attempting to refresh...');
                await keycloak.updateToken(0); // Force refresh
                throw new Error('Authentication failed. Please try again.');
            }
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        addMessageToChat('assistant', data.response);
        
        // Update chat history for context
        chatHistory.push({ role: 'user', content: message });
        chatHistory.push({ role: 'assistant', content: data.response });
        
        // Keep only last 10 messages for context
        if (chatHistory.length > 10) {
            chatHistory = chatHistory.slice(-10);
        }
        
    } catch (error) {
        console.error('Chat error:', error);
        addMessageToChat('assistant', `Sorry, I encountered an error: ${error.message}`);
    } finally {
        // Re-enable input and button
        chatInput.disabled = false;
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send';
        chatInput.focus();
    }
}

function addMessageToChat(role, content) {
    const chatContainer = document.getElementById('chatContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${role}-message`;
    messageDiv.textContent = content;
    
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

window.addEventListener('load', initKeycloak);