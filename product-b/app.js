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
    
    console.log('Product B: User authenticated successfully');
    console.log('Token info:', tokenParsed);
}

function showUnauthenticated() {
    document.getElementById('authenticated').style.display = 'none';
    document.getElementById('unauthenticated').style.display = 'block';
}

function setupTokenRefresh() {
    keycloak.onTokenExpired = () => {
        console.log('Product B: Token expired, attempting refresh...');
        keycloak.updateToken(30)
            .then(refreshed => {
                if (refreshed) {
                    console.log('Product B: Token refreshed successfully');
                } else {
                    console.log('Product B: Token still valid');
                }
            })
            .catch(error => {
                console.error('Product B: Failed to refresh token:', error);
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

window.addEventListener('load', initKeycloak);