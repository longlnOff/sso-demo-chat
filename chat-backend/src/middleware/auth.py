from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import requests
import jwt
import json
from src.config.settings import settings
import logging

logger = logging.getLogger(__name__)

class TokenVerifier:
    def __init__(self):
        self.keycloak_url = settings.keycloak_url
        self.realm = settings.keycloak_realm
        self.certs_url = f"{self.keycloak_url}/realms/{self.realm}/protocol/openid-connect/certs"
        self._public_keys = None
        
    def get_public_keys(self):
        """Get public keys from Keycloak"""
        if self._public_keys is None:
            try:
                response = requests.get(self.certs_url)
                response.raise_for_status()
                jwks = response.json()
                self._public_keys = {}
                
                for key in jwks['keys']:
                    self._public_keys[key['kid']] = jwt.algorithms.RSAAlgorithm.from_jwk(json.dumps(key))
                    
            except Exception as e:
                logger.error(f"Failed to get public keys: {e}")
                raise HTTPException(status_code=500, detail="Could not get public keys")
        
        return self._public_keys
        
    async def verify_token(self, token: str) -> dict:
        """Verify JWT token using Keycloak public keys"""
        try:
            # Get the token header to find the key ID
            unverified_header = jwt.get_unverified_header(token)
            kid = unverified_header.get('kid')
            
            if not kid:
                raise HTTPException(status_code=401, detail="Token missing kid")
            
            # Get public keys
            public_keys = self.get_public_keys()
            
            if kid not in public_keys:
                raise HTTPException(status_code=401, detail="Invalid token key")
            
            # Verify and decode the token
            payload = jwt.decode(
                token,
                public_keys[kid],
                algorithms=['RS256'],
                audience='account',  # Standard Keycloak audience
                options={
                    "verify_signature": True,
                    "verify_aud": False,  # Disable audience verification for now
                    "verify_exp": True,
                    "verify_iat": True,
                    "verify_nbf": True
                }
            )
            
            return payload
            
        except jwt.ExpiredSignatureError:
            logger.error("Token has expired")
            raise HTTPException(status_code=401, detail="Token has expired")
        except jwt.InvalidTokenError as e:
            logger.error(f"Invalid token: {e}")
            raise HTTPException(status_code=401, detail="Invalid token")
        except Exception as e:
            logger.error(f"Unexpected error during token verification: {e}")
            raise HTTPException(status_code=500, detail="Internal server error")

# Global token verifier instance
token_verifier = TokenVerifier()

# Security scheme for extracting Bearer tokens
security = HTTPBearer(auto_error=False)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Dependency to get current user from token"""
    if not credentials:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    
    token = credentials.credentials
    user_info = await token_verifier.verify_token(token)
    
    return {
        "user_id": user_info.get("sub"),
        "username": user_info.get("preferred_username"),
        "email": user_info.get("email"),
        "token_info": user_info
    }