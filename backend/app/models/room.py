"""
Room database model
"""
from sqlalchemy import Column, String, Text, DateTime, Integer
from sqlalchemy.sql import func
from datetime import datetime

from app.core.database import Base


class Room(Base):
    """Room model for storing collaborative coding sessions"""
    
    __tablename__ = "rooms"
    
    id = Column(String(8), primary_key=True, index=True)
    code_content = Column(Text, default="", nullable=False)
    language = Column(String(50), default="python", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    last_activity = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    active_users = Column(Integer, default=0, nullable=False)
    
    def __repr__(self):
        return f"<Room(id={self.id}, language={self.language}, active_users={self.active_users})>"
    
    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "code_content": self.code_content,
            "language": self.language,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "last_activity": self.last_activity.isoformat() if self.last_activity else None,
            "active_users": self.active_users
        }