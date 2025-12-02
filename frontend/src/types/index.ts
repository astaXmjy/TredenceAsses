/**
 * Core application types
 */

export interface Room {
  id: string;
  code_content: string;
  language: string;
  created_at: string;
  updated_at: string;
  active_users: number;
}

export interface CreateRoomRequest {
  language?: string;
}

export interface CreateRoomResponse {
  id: string;
  code_content: string;
  language: string;
  created_at: string;
  updated_at: string;
  active_users: number;
}

export interface AutocompleteRequest {
  code: string;
  cursor_position: number;
  language: string;
}

export interface Suggestion {
  text: string;
  description: string;
  confidence: number;
}

export interface AutocompleteResponse {
  suggestions: Suggestion[];
  processing_time_ms: number;
}

export interface User {
  id: string;
  name?: string;
  color: string;
}

export interface CursorPosition {
  user_id: string;
  position: number;
  line: number;
  column: number;
}

// WebSocket Message Types
export type WSMessageType = 
  | 'code_update'
  | 'cursor_position'
  | 'user_joined'
  | 'user_left'
  | 'room_state'
  | 'ping'
  | 'pong'
  | 'error';

export interface WSMessage {
  type: WSMessageType;
  room_id?: string;
  user_id?: string;
  data?: any;
  timestamp?: string;
}

export interface CodeUpdateMessage {
  type: 'code_update';
  room_id: string;
  user_id: string;
  data: {
    code: string;
    cursor_position?: number;
  };
}

export interface CursorPositionMessage {
  type: 'cursor_position';
  room_id: string;
  user_id: string;
  data: {
    position: number;
  };
}

export interface UserJoinedMessage {
  type: 'user_joined';
  user_id: string;
  timestamp: string;
  active_users: number;
}

export interface UserLeftMessage {
  type: 'user_left';
  user_id: string;
  timestamp: string;
  active_users: number;
}

export interface RoomStateMessage {
  type: 'room_state';
  room_id: string;
  data: {
    code: string;
    active_users: number;
  };
  timestamp: string;
}

export enum ConnectionStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  RECONNECTING = 'reconnecting',
  ERROR = 'error',
}

export interface EditorState {
  code: string;
  language: string;
  cursorPosition: number;
  selectedText: string;
}

export interface AppState {
  currentRoom: Room | null;
  connectionStatus: ConnectionStatus;
  users: User[];
  cursorPositions: CursorPosition[];
  error: string | null;
  isLoading: boolean;
}