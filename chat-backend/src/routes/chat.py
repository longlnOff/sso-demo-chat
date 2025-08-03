from fastapi import APIRouter, Depends, HTTPException, status
from openai import OpenAI
import logging
from typing import Dict, Any

from src.models.chat import ChatRequest, ChatResponse, ErrorResponse
from src.middleware.auth import get_current_user
from src.config.settings import settings

logger = logging.getLogger(__name__)

# Initialize OpenAI client
client = OpenAI(
            api_key=settings.openai_api_key,
            base_url="https://mkp-api.fptcloud.com"
        )

router = APIRouter(prefix="/api/v1", tags=["chat"])

@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Chat endpoint that verifies token and performs OpenAI chat completion
    """
    try:
        logger.info(f"Chat request from user: {current_user.get('username')}")
        
        # Prepare messages for OpenAI
        messages = []
        
        # Add system prompt if provided
        if request.system_prompt:
            messages.append({"role": "system", "content": request.system_prompt})
        
        # Add conversation history
        for msg in request.history:
            messages.append({"role": msg.role, "content": msg.content})
        
        # Add current user message
        messages.append({"role": "user", "content": request.message})
        
        # Call OpenAI API
        response = client.chat.completions.create(
            model="DeepSeek-V3",
            messages=messages,
            temperature=request.temperature,
            max_tokens=request.max_tokens
        )
        
        assistant_response = response.choices[0].message.content
        
        logger.info(f"Successfully processed chat request for user: {current_user.get('username')}")
        
        return ChatResponse(response=assistant_response)
        
    except Exception as e:
        logger.error(f"Error processing chat request: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing chat request: {str(e)}"
        )

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "chat-backend"}

@router.get("/protected")
async def protected_endpoint(current_user: Dict[str, Any] = Depends(get_current_user)):
    """Test endpoint to verify token authentication"""
    return {
        "message": "Access granted!",
        "user": {
            "id": current_user.get("user_id"),
            "username": current_user.get("username"),
            "email": current_user.get("email")
        }
    }
