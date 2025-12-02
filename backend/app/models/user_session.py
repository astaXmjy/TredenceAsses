"""
User session database model
"""
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class UserSession(Base):
    """Track active user sessions in rooms"""
    
    __tablename__ = "user_sessions"
    
    id = Column(String(36), primary_key=True, index=True)
    room_id = Column(String(8), ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False, index=True)
    user_name = Column(String(100), nullable=True)
    connected_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    last_seen = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    def __repr__(self):
        return f"<UserSession(id={self.id}, room_id={self.room_id}, user_name={self.user_name})>"
    
    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "room_id": self.room_id,
            "user_name": self.user_name,
            "connected_at": self.connected_at.isoformat() if self.connected_at else None,
            "last_seen": self.last_seen.isoformat() if self.last_seen else None
        }