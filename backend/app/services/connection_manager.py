"""
WebSocket connection manager for handling real-time connections
"""
from fastapi import WebSocket
from typing import Dict, List, Set
import json
import logging
from datetime import datetime
import asyncio

logger = logging.getLogger(__name__)


class ConnectionManager:
    """Manages WebSocket connections for rooms"""
    
    def __init__(self):
        # room_id -> list of WebSocket connections
        self.active_connections: Dict[str, List[WebSocket]] = {}
        # WebSocket -> room_id mapping
        self.connection_rooms: Dict[WebSocket, str] = {}
        # room_id -> set of user_ids
        self.room_users: Dict[str, Set[str]] = {}
        # Lock for thread-safe operations
        self._lock = asyncio.Lock()
    
    async def connect(self, websocket: WebSocket, room_id: str, user_id: str = None):
        """Add a new WebSocket connection to a room"""
        await websocket.accept()
        
        async with self._lock:
            # Initialize room if it doesn't exist
            if room_id not in self.active_connections:
                self.active_connections[room_id] = []
                self.room_users[room_id] = set()
            
            # Add connection
            self.active_connections[room_id].append(websocket)
            self.connection_rooms[websocket] = room_id
            
            # Track user
            if user_id:
                self.room_users[room_id].add(user_id)
        
        logger.info(f"User {user_id} connected to room {room_id}")
        
        # Notify other users
        await self.broadcast(
            room_id,
            {
                "type": "user_joined",
                "user_id": user_id,
                "timestamp": datetime.utcnow().isoformat(),
                "active_users": len(self.active_connections.get(room_id, []))
            },
            exclude=websocket
        )
    
    async def disconnect(self, websocket: WebSocket, user_id: str = None):
        """Remove a WebSocket connection"""
        async with self._lock:
            room_id = self.connection_rooms.get(websocket)
            
            if room_id:
                # Remove connection
                if websocket in self.active_connections.get(room_id, []):
                    self.active_connections[room_id].remove(websocket)
                
                # Remove user tracking
                if user_id and user_id in self.room_users.get(room_id, set()):
                    self.room_users[room_id].remove(user_id)
                
                # Clean up empty rooms
                if not self.active_connections.get(room_id):
                    del self.active_connections[room_id]
                    if room_id in self.room_users:
                        del self.room_users[room_id]
                
                # Remove from connection mapping
                del self.connection_rooms[websocket]
                
                logger.info(f"User {user_id} disconnected from room {room_id}")
                
                # Notify other users
                await self.broadcast(
                    room_id,
                    {
                        "type": "user_left",
                        "user_id": user_id,
                        "timestamp": datetime.utcnow().isoformat(),
                        "active_users": len(self.active_connections.get(room_id, []))
                    }
                )
    
    async def send_personal_message(self, message: dict, websocket: WebSocket):
        """Send a message to a specific WebSocket"""
        try:
            await websocket.send_json(message)
        except Exception as e:
            logger.error(f"Error sending personal message: {str(e)}")
            await self.disconnect(websocket)
    
    async def broadcast(
        self, 
        room_id: str, 
        message: dict, 
        exclude: WebSocket = None
    ):
        """Broadcast a message to all connections in a room"""
        if room_id not in self.active_connections:
            return
        
        # Add timestamp if not present
        if "timestamp" not in message:
            message["timestamp"] = datetime.utcnow().isoformat()
        
        disconnected = []
        
        for connection in self.active_connections.get(room_id, []):
            if connection == exclude:
                continue
            
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to connection: {str(e)}")
                disconnected.append(connection)
        
        # Clean up disconnected connections
        for connection in disconnected:
            await self.disconnect(connection)
    
    async def broadcast_code_update(
        self, 
        room_id: str, 
        code: str, 
        user_id: str = None,
        cursor_position: int = None,
        exclude: WebSocket = None
    ):
        """Broadcast a code update to all users in a room"""
        message = {
            "type": "code_update",
            "room_id": room_id,
            "user_id": user_id,
            "data": {
                "code": code,
                "cursor_position": cursor_position
            }
        }
        await self.broadcast(room_id, message, exclude=exclude)
    
    async def broadcast_cursor_position(
        self,
        room_id: str,
        user_id: str,
        position: int,
        exclude: WebSocket = None
    ):
        """Broadcast cursor position update"""
        message = {
            "type": "cursor_position",
            "room_id": room_id,
            "user_id": user_id,
            "data": {
                "position": position
            }
        }
        await self.broadcast(room_id, message, exclude=exclude)
    
    def get_room_connection_count(self, room_id: str) -> int:
        """Get the number of active connections in a room"""
        return len(self.active_connections.get(room_id, []))
    
    def get_room_users(self, room_id: str) -> Set[str]:
        """Get set of user IDs in a room"""
        return self.room_users.get(room_id, set())
    
    async def send_room_state(self, websocket: WebSocket, room_id: str, code: str):
        """Send current room state to a newly connected user"""
        message = {
            "type": "room_state",
            "room_id": room_id,
            "data": {
                "code": code,
                "active_users": self.get_room_connection_count(room_id)
            },
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.send_personal_message(message, websocket)


# Global connection manager instance
manager = ConnectionManager()