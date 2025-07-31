from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

# Database Models
class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    conversation_id: str
    role: str  # "user" or "assistant"
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    context_suggestions: List[str] = Field(default_factory=list)
    processing_time: Optional[float] = None
    token_usage: Optional[int] = None

class MessageCreate(BaseModel):
    content: str
    role: str

class MessageResponse(BaseModel):
    id: str
    content: str
    role: str
    timestamp: datetime
    context_suggestions: List[str]
    processing_time: Optional[float] = None

class Conversation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    message_count: int = 0
    last_message_preview: str = ""

class ConversationCreate(BaseModel):
    title: str = "محادثة جديدة"

class ConversationWithMessages(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int
    messages: List[Message] = Field(default_factory=list)