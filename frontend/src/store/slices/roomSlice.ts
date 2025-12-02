/**
 * Redux slice for room state management
 */
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiService } from '@/services/api.service';
import type { Room, CreateRoomRequest, User, CursorPosition } from '@/types';
import { ConnectionStatus } from '@/types';

interface RoomState {
  currentRoom: Room | null;
  code: string;
  language: string;
  connectionStatus: ConnectionStatus;
  users: User[];
  cursorPositions: CursorPosition[];
  error: string | null;
  isLoading: boolean;
}

const initialState: RoomState = {
  currentRoom: null,
  code: '// Start coding here...\n',
  language: 'python',
  connectionStatus: ConnectionStatus.DISCONNECTED,
  users: [],
  cursorPositions: [],
  error: null,
  isLoading: false,
};

// Async thunks
export const createRoom = createAsyncThunk(
  'room/create',
  async (data: CreateRoomRequest = {}, { rejectWithValue }) => {
    try {
      const room = await apiService.createRoom(data);
      return room;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create room');
    }
  }
);

export const fetchRoom = createAsyncThunk(
  'room/fetch',
  async (roomId: string, { rejectWithValue }) => {
    try {
      const room = await apiService.getRoom(roomId);
      return room;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch room');
    }
  }
);

const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    setCode: (state, action: PayloadAction<string>) => {
      state.code = action.payload;
    },

    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },

    setConnectionStatus: (state, action: PayloadAction<ConnectionStatus>) => {
      state.connectionStatus = action.payload;
    },

    addUser: (state, action: PayloadAction<User>) => {
      const exists = state.users.find((u) => u.id === action.payload.id);
      if (!exists) {
        state.users.push(action.payload);
      }
    },

    removeUser: (state, action: PayloadAction<string>) => {
      state.users = state.users.filter((u) => u.id !== action.payload);
      state.cursorPositions = state.cursorPositions.filter(
        (c) => c.user_id !== action.payload
      );
    },

    updateCursorPosition: (state, action: PayloadAction<CursorPosition>) => {
      const index = state.cursorPositions.findIndex(
        (c) => c.user_id === action.payload.user_id
      );
      if (index !== -1) {
        state.cursorPositions[index] = action.payload;
      } else {
        state.cursorPositions.push(action.payload);
      }
    },

    clearRoom: (state) => {
      state.currentRoom = null;
      state.code = '// Start coding here...\n';
      state.users = [];
      state.cursorPositions = [];
      state.connectionStatus = ConnectionStatus.DISCONNECTED;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Create room
    builder
      .addCase(createRoom.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentRoom = action.payload;
        state.code = action.payload.code_content;
        state.language = action.payload.language;
      })
      .addCase(createRoom.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch room
    builder
      .addCase(fetchRoom.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRoom.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentRoom = action.payload;
        state.code = action.payload.code_content;
        state.language = action.payload.language;
      })
      .addCase(fetchRoom.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setCode,
  setLanguage,
  setConnectionStatus,
  addUser,
  removeUser,
  updateCursorPosition,
  clearRoom,
  setError,
  clearError,
} = roomSlice.actions;

export default roomSlice.reducer;