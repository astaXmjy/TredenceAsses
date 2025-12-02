"""
Room service - Business logic for room operations
"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from sqlalchemy.sql import func
from datetime import datetime, timedelta
import secrets
import string
import logging

from app.models.room import Room
from app.models.user_session import UserSession
from app.core.config import settings

logger = logging.getLogger(__name__)


class RoomService:
    """Service for managing rooms"""
    
    @staticmethod
    def generate_room_id() -> str:
        """Generate a unique room ID"""
        alphabet = string.ascii_uppercase + string.digits
        return ''.join(secrets.choice(alphabet) for _ in range(settings.ROOM_CODE_LENGTH))
    
    @staticmethod
    async def create_room(db: AsyncSession, language: str = "python") -> Room:
        """Create a new room"""
        try:
            # Generate unique room ID
            while True:
                room_id = RoomService.generate_room_id()
                existing = await db.get(Room, room_id)
                if not existing:
                    break
            
            # Create room
            room = Room(
                id=room_id,
                language=language,
                code_content="# Start coding here...\n",
                active_users=0
            )
            
            db.add(room)
            await db.commit()
            await db.refresh(room)
            
            logger.info(f"Created room: {room_id}")
            return room
            
        except Exception as e:
            await db.rollback()
            logger.error(f"Error creating room: {str(e)}")
            raise
    
    @staticmethod
    async def get_room(db: AsyncSession, room_id: str) -> Room | None:
        """Get room by ID"""
        try:
            result = await db.execute(
                select(Room).where(Room.id == room_id)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error getting room {room_id}: {str(e)}")
            return None
    
    @staticmethod
    async def update_room_code(
        db: AsyncSession, 
        room_id: str, 
        code_content: str,
        language: str | None = None
    ) -> Room | None:
        """Update room code content"""
        try:
            room = await db.get(Room, room_id)
            if not room:
                return None
            
            room.code_content = code_content
            if language:
                room.language = language
            room.last_activity = datetime.utcnow()
            
            await db.commit()
            await db.refresh(room)
            
            return room
            
        except Exception as e:
            await db.rollback()
            logger.error(f"Error updating room {room_id}: {str(e)}")
            raise
    
    @staticmethod
    async def increment_user_count(db: AsyncSession, room_id: str) -> bool:
        """Increment active user count"""
        try:
            await db.execute(
                update(Room)
                .where(Room.id == room_id)
                .values(
                    active_users=Room.active_users + 1,
                    last_activity=datetime.utcnow()
                )
            )
            await db.commit()
            return True
        except Exception as e:
            await db.rollback()
            logger.error(f"Error incrementing user count for room {room_id}: {str(e)}")
            return False
    
    @staticmethod
    async def decrement_user_count(db: AsyncSession, room_id: str) -> bool:
        """Decrement active user count"""
        try:
            await db.execute(
                update(Room)
                .where(Room.id == room_id)
                .values(
                    active_users=func.greatest(Room.active_users - 1, 0),
                    last_activity=datetime.utcnow()
                )
            )
            await db.commit()
            return True
        except Exception as e:
            await db.rollback()
            logger.error(f"Error decrementing user count for room {room_id}: {str(e)}")
            return False
    
    @staticmethod
    async def cleanup_inactive_rooms(db: AsyncSession) -> int:
        """Clean up rooms that have been inactive"""
        try:
            cutoff_time = datetime.utcnow() - timedelta(seconds=settings.ROOM_INACTIVITY_TIMEOUT)
            
            result = await db.execute(
                delete(Room)
                .where(Room.last_activity < cutoff_time)
                .where(Room.active_users == 0)
            )
            
            await db.commit()
            deleted_count = result.rowcount
            
            if deleted_count > 0:
                logger.info(f"Cleaned up {deleted_count} inactive rooms")
            
            return deleted_count
            
        except Exception as e:
            await db.rollback()
            logger.error(f"Error cleaning up rooms: {str(e)}")
            return 0
    
    @staticmethod
    async def get_room_stats(db: AsyncSession, room_id: str) -> dict:
        """Get room statistics"""
        try:
            room = await db.get(Room, room_id)
            if not room:
                return {}
            
            # Count active sessions
            result = await db.execute(
                select(func.count(UserSession.id))
                .where(UserSession.room_id == room_id)
            )
            session_count = result.scalar()
            
            return {
                "room_id": room.id,
                "active_users": room.active_users,
                "active_sessions": session_count,
                "language": room.language,
                "code_length": len(room.code_content),
                "last_activity": room.last_activity.isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error getting room stats for {room_id}: {str(e)}")
            return {}