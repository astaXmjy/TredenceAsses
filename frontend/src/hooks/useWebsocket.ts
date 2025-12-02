/**
 * Custom hook for WebSocket management
 */
import { useEffect, useCallback, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  setCode,
  setConnectionStatus,
  addUser,
  removeUser,
  updateCursorPosition,
} from '@/store/slices/roomSlice';
import { wsService } from '@/services/websocket.service';
import { ConnectionStatus } from '@/types';
import type { WSMessage } from '@/types';

export const useWebSocket = (roomId: string | null) => {
  const dispatch = useAppDispatch();
  const { code, language } = useAppSelector((state) => state.room);
  const sendTimeoutRef = useRef<number | null>(null);
  const lastSentCodeRef = useRef<string>('');

  // Handle incoming messages
  const handleMessage = useCallback(
    (message: WSMessage) => {
      switch (message.type) {
        case 'room_state':
          // Initial room state
          if (message.data?.code) {
            dispatch(setCode(message.data.code));
            lastSentCodeRef.current = message.data.code;
          }
          break;

        case 'code_update':
          // Code update from another user
          if (message.data?.code && message.data.code !== lastSentCodeRef.current) {
            dispatch(setCode(message.data.code));
          }
          break;

        case 'cursor_position':
          // Cursor position update
          if (message.user_id && message.data?.position !== undefined) {
            dispatch(
              updateCursorPosition({
                user_id: message.user_id,
                position: message.data.position,
                line: 0,
                column: 0,
              })
            );
          }
          break;

        case 'user_joined':
          // User joined
          if (message.user_id) {
            dispatch(
              addUser({
                id: message.user_id,
                color: getRandomColor(),
              })
            );
          }
          break;

        case 'user_left':
          // User left
          if (message.user_id) {
            dispatch(removeUser(message.user_id));
          }
          break;

        case 'pong':
          // Heartbeat response
          console.log('[WS] Received pong');
          break;

        case 'error':
          console.error('[WS] Server error:', message.data);
          break;

        default:
          console.warn('[WS] Unknown message type:', message.type);
      }
    },
    [dispatch]
  );

  // Handle connection open
  const handleOpen = useCallback(() => {
    dispatch(setConnectionStatus(ConnectionStatus.CONNECTED));
  }, [dispatch]);

  // Handle connection close
  const handleClose = useCallback(() => {
    dispatch(setConnectionStatus(ConnectionStatus.DISCONNECTED));
  }, [dispatch]);

  // Handle connection error
  const handleError = useCallback(() => {
    dispatch(setConnectionStatus(ConnectionStatus.ERROR));
  }, [dispatch]);

  // Connect to WebSocket
  useEffect(() => {
    if (!roomId) return;

    dispatch(setConnectionStatus(ConnectionStatus.CONNECTING));
    wsService.connect(roomId);

    const unsubMessage = wsService.onMessage(handleMessage);
    const unsubOpen = wsService.onOpen(handleOpen);
    const unsubClose = wsService.onClose(handleClose);
    const unsubError = wsService.onError(handleError);

    return () => {
      unsubMessage();
      unsubOpen();
      unsubClose();
      unsubError();
      wsService.disconnect();
    };
  }, [roomId, handleMessage, handleOpen, handleClose, handleError, dispatch]);

  // Send code updates with debouncing
  const sendCodeUpdate = useCallback(
    (newCode: string, cursorPosition?: number) => {
      // Clear existing timeout
      if (sendTimeoutRef.current) {
        clearTimeout(sendTimeoutRef.current);
      }

      // Debounce sending
      sendTimeoutRef.current = window.setTimeout(() => {
        if (wsService.isConnected() && newCode !== lastSentCodeRef.current) {
          wsService.sendCodeUpdate(newCode, cursorPosition);
          lastSentCodeRef.current = newCode;
        }
      }, 300); // 300ms debounce
    },
    []
  );

  // Send cursor position
  const sendCursorPosition = useCallback((position: number) => {
    if (wsService.isConnected()) {
      wsService.sendCursorPosition(position);
    }
  }, []);

  return {
    sendCodeUpdate,
    sendCursorPosition,
    isConnected: wsService.isConnected(),
  };
};

// Utility function to generate random colors for users
function getRandomColor(): string {
  const colors = [
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA07A',
    '#98D8C8',
    '#F7DC6F',
    '#BB8FCE',
    '#85C1E2',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}