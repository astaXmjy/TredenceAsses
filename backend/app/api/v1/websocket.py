"""
WebSocket endpoint for real-time collaboration
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.ext.asyncio import AsyncSession
import json
import logging
import uuid

from app.core.database import get_db
from app.services.connection_manager import manager
from app.services.room_service import RoomService

logger = logging.getLogger(__name__)

websocket_router = APIRouter()


@websocket_router.websocket("/ws/{room_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    room_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    WebSocket endpoint for real-time collaborative coding.
    
    - **room_id**: The unique identifier of the room to join
    
    Message types:
    - code_update: Broadcast code changes to all users
    - cursor_position: Broadcast cursor position changes
    - ping: Heartbeat message
    
    Example message:
    ```json
    {
        "type": "code_update",
        "data": {
            "code": "print('Hello, World!')",
            "cursor_position": 23
        }
    }
    ```
    """
    user_id = str(uuid.uuid4())
    
    try:
        # Verify room exists
        room = await RoomService.get_room(db, room_id)
        if not room:
            await websocket.close(code=4004, reason="Room not found")
            return
        
        # Connect user
        await manager.connect(websocket, room_id, user_id)
        await RoomService.increment_user_count(db, room_id)
        
        # Send current room state to newly connected user
        await manager.send_room_state(websocket, room_id, room.code_content)
        
        logger.info(f"User {user_id} connected to room {room_id}")
        
        # Message handling loop
        while True:
            try:
                # Receive message
                data = await websocket.receive_text()
                message = json.loads(data)
                
                message_type = message.get("type")
                message_data = message.get("data", {})
                
                # Handle different message types
                if message_type == "code_update":
                    # Update code in database
                    code = message_data.get("code", "")
                    cursor_position = message_data.get("cursor_position")
                    
                    await RoomService.update_room_code(db, room_id, code)
                    
                    # Broadcast to other users
                    await manager.broadcast_code_update(
                        room_id=room_id,
                        code=code,
                        user_id=user_id,
                        cursor_position=cursor_position,
                        exclude=websocket
                    )
                    
                    logger.debug(f"Code update from {user_id} in room {room_id}")
                
                elif message_type == "cursor_position":
                    # Broadcast cursor position
                    position = message_data.get("position", 0)
                    
                    await manager.broadcast_cursor_position(
                        room_id=room_id,
                        user_id=user_id,
                        position=position,
                        exclude=websocket
                    )
                
                elif message_type == "ping":
                    # Respond to heartbeat
                    await manager.send_personal_message(
                        {"type": "pong"},
                        websocket
                    )
                
                else:
                    logger.warning(f"Unknown message type: {message_type}")
                
            except json.JSONDecodeError as e:
                logger.error(f"Invalid JSON from {user_id}: {str(e)}")
                await manager.send_personal_message(
                    {
                        "type": "error",
                        "error": "Invalid JSON format"
                    },
                    websocket
                )
            
            except Exception as e:
                logger.error(f"Error processing message from {user_id}: {str(e)}")
                break
    
    except WebSocketDisconnect:
        logger.info(f"User {user_id} disconnected from room {room_id}")
    
    except Exception as e:
        logger.error(f"WebSocket error for user {user_id}: {str(e)}")
    
    finally:
        # Clean up
        await manager.disconnect(websocket, user_id)
        await RoomService.decrement_user_count(db, room_id)
        logger.info(f"User {user_id} cleaned up from room {room_id}")