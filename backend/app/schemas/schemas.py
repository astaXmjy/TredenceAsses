"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# Room Schemas
class RoomCreate(BaseModel):
    """Schema for creating a new room"""
    language: str = Field(default="python", description="Programming language for the room")


class RoomResponse(BaseModel):
    """Schema for room response"""
    id: str = Field(..., description="Unique room identifier")
    code_content: str = Field(default="", description="Current code content")
    language: str = Field(..., description="Programming language")
    created_at: datetime
    updated_at: datetime
    active_users: int = Field(..., description="Number of active users in the room")
    
    class Config:
        from_attributes = True


class RoomJoin(BaseModel):
    """Schema for joining a room"""
    room_id: str = Field(..., description="Room ID to join")
    user_name: Optional[str] = Field(None, description="Optional username")


# Autocomplete Schemas
class AutocompleteRequest(BaseModel):
    """Schema for autocomplete request"""
    code: str = Field(..., description="Current code content")
    cursor_position: int = Field(..., ge=0, description="Cursor position in the code")
    language: str = Field(default="python", description="Programming language")


class Suggestion(BaseModel):
    """Single autocomplete suggestion"""
    text: str = Field(..., description="Suggested code")
    description: str = Field(..., description="Description of the suggestion")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score")


class AutocompleteResponse(BaseModel):
    """Schema for autocomplete response"""
    suggestions: List[Suggestion] = Field(default_factory=list, description="List of suggestions")
    processing_time_ms: float = Field(..., description="Processing time in milliseconds")


# WebSocket Schemas
class WSMessage(BaseModel):
    """WebSocket message schema"""
    type: str = Field(..., description="Message type: code_update, cursor_position, user_joined, user_left")
    room_id: str = Field(..., description="Room identifier")
    user_id: Optional[str] = Field(None, description="User identifier")
    data: Optional[dict] = Field(None, description="Message payload")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class CodeUpdate(BaseModel):
    """Schema for code update messages"""
    code: str = Field(..., description="Updated code content")
    cursor_position: Optional[int] = Field(None, description="Cursor position")
    language: Optional[str] = Field(None, description="Programming language")


class CursorPosition(BaseModel):
    """Schema for cursor position updates"""
    position: int = Field(..., ge=0, description="Cursor position")
    user_id: str = Field(..., description="User identifier")


# Error Response
class ErrorResponse(BaseModel):
    """Schema for error responses"""
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Detailed error information")
    code: Optional[str] = Field(None, description="Error code")