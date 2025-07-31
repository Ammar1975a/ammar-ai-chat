from motor.motor_asyncio import AsyncIOMotorClient
from typing import List, Optional
import os
from .models import Conversation, Message, ConversationWithMessages
from datetime import datetime

class DatabaseService:
    def __init__(self, db):
        self.db = db
        self.conversations = db.conversations
        self.messages = db.messages

    async def create_conversation(self, title: str) -> Conversation:
        """Create a new conversation"""
        conversation = Conversation(title=title)
        await self.conversations.insert_one(conversation.dict())
        return conversation

    async def get_conversations(self) -> List[Conversation]:
        """Get all conversations sorted by updated_at desc"""
        cursor = self.conversations.find().sort("updated_at", -1)
        conversations = []
        async for conv_dict in cursor:
            conversations.append(Conversation(**conv_dict))
        return conversations

    async def get_conversation_with_messages(self, conversation_id: str) -> Optional[ConversationWithMessages]:
        """Get conversation with all its messages"""
        # Get conversation
        conv_dict = await self.conversations.find_one({"id": conversation_id})
        if not conv_dict:
            return None
            
        conversation = Conversation(**conv_dict)
        
        # Get messages
        messages_cursor = self.messages.find({"conversation_id": conversation_id}).sort("timestamp", 1)
        messages = []
        async for msg_dict in messages_cursor:
            messages.append(Message(**msg_dict))
        
        return ConversationWithMessages(
            id=conversation.id,
            title=conversation.title,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            message_count=conversation.message_count,
            messages=messages
        )

    async def add_message(self, conversation_id: str, role: str, content: str, 
                         context_suggestions: List[str] = None, 
                         processing_time: float = None,
                         token_usage: int = None) -> Message:
        """Add a message to conversation"""
        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content,
            context_suggestions=context_suggestions or [],
            processing_time=processing_time,
            token_usage=token_usage
        )
        
        # Insert message
        await self.messages.insert_one(message.dict())
        
        # Update conversation metadata
        await self.update_conversation_metadata(conversation_id, content)
        
        return message

    async def update_conversation_metadata(self, conversation_id: str, last_message_content: str):
        """Update conversation title and metadata"""
        # Count messages
        message_count = await self.messages.count_documents({"conversation_id": conversation_id})
        
        # Get preview of last message (first 50 chars)
        preview = last_message_content[:50] + "..." if len(last_message_content) > 50 else last_message_content
        
        # Update conversation
        await self.conversations.update_one(
            {"id": conversation_id},
            {
                "$set": {
                    "updated_at": datetime.utcnow(),
                    "message_count": message_count,
                    "last_message_preview": preview
                }
            }
        )

    async def update_conversation_title(self, conversation_id: str, title: str):
        """Update conversation title based on first user message"""
        await self.conversations.update_one(
            {"id": conversation_id},
            {"$set": {"title": title}}
        )

    async def delete_conversation(self, conversation_id: str) -> bool:
        """Delete conversation and all its messages"""
        # Delete messages first
        await self.messages.delete_many({"conversation_id": conversation_id})
        
        # Delete conversation
        result = await self.conversations.delete_one({"id": conversation_id})
        return result.deleted_count > 0