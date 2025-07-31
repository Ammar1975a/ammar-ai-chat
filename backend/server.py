from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List
from .models import (
    Conversation, ConversationCreate, ConversationWithMessages,
    Message, MessageCreate, MessageResponse
)
from .database import DatabaseService
from .ai_service import AIService

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize services
db_service = DatabaseService(db)
ai_service = AIService()

# Create the main app
app = FastAPI(title="Shoe Manufacturing AI Assistant")

# Create API router
api_router = APIRouter(prefix="/api")

# Health check
@api_router.get("/")
async def root():
    return {"message": "Shoe Manufacturing AI Assistant API", "status": "running"}

# Conversations endpoints
@api_router.get("/conversations", response_model=List[Conversation])
async def get_conversations():
    """Get all conversations"""
    try:
        conversations = await db_service.get_conversations()
        return conversations
    except Exception as e:
        logging.error(f"Error getting conversations: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve conversations")

@api_router.post("/conversations", response_model=ConversationWithMessages)
async def create_conversation(conversation_data: ConversationCreate):
    """Create a new conversation"""
    try:
        conversation = await db_service.create_conversation(conversation_data.title)
        return ConversationWithMessages(
            id=conversation.id,
            title=conversation.title,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            message_count=0,
            messages=[]
        )
    except Exception as e:
        logging.error(f"Error creating conversation: {e}")
        raise HTTPException(status_code=500, detail="Failed to create conversation")

@api_router.get("/conversations/{conversation_id}/messages", response_model=ConversationWithMessages)
async def get_conversation_messages(conversation_id: str):
    """Get conversation with all messages"""
    try:
        conversation = await db_service.get_conversation_with_messages(conversation_id)
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        return conversation
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error getting conversation messages: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve messages")

@api_router.post("/conversations/{conversation_id}/messages", response_model=MessageResponse)
async def send_message(conversation_id: str, message_data: MessageCreate):
    """Send a message and get AI response"""
    try:
        # Check if conversation exists
        conversation = await db_service.get_conversation_with_messages(conversation_id)
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Add user message
        user_message = await db_service.add_message(
            conversation_id=conversation_id,
            role=message_data.role,
            content=message_data.content
        )
        
        # If this is the first user message, update conversation title
        if len(conversation.messages) == 0:
            title = message_data.content[:30] + "..." if len(message_data.content) > 30 else message_data.content
            await db_service.update_conversation_title(conversation_id, title)
        
        # Generate AI response only for user messages
        if message_data.role == "user":
            # Get updated conversation with the new user message
            updated_conversation = await db_service.get_conversation_with_messages(conversation_id)
            
            # Generate AI response
            ai_content, suggestions, processing_time, token_usage = await ai_service.generate_response(
                updated_conversation.messages
            )
            
            # Add AI message
            ai_message = await db_service.add_message(
                conversation_id=conversation_id,
                role="assistant",
                content=ai_content,
                context_suggestions=suggestions,
                processing_time=processing_time,
                token_usage=token_usage
            )
            
            return MessageResponse(
                id=ai_message.id,
                content=ai_message.content,
                role=ai_message.role,
                timestamp=ai_message.timestamp,
                context_suggestions=ai_message.context_suggestions,
                processing_time=ai_message.processing_time
            )
        else:
            # Return the user message if it's not a user message (shouldn't happen normally)
            return MessageResponse(
                id=user_message.id,
                content=user_message.content,
                role=user_message.role,
                timestamp=user_message.timestamp,
                context_suggestions=user_message.context_suggestions
            )
            
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error sending message: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to send message: {str(e)}")

@api_router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation"""
    try:
        success = await db_service.delete_conversation(conversation_id)
        if not success:
            raise HTTPException(status_code=404, detail="Conversation not found")
        return {"message": "Conversation deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error deleting conversation: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete conversation")

# Include router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()