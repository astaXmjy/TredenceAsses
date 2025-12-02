/**
 * Redux slice for editor state management
 */
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiService } from '@/services/api.service';
import type { AutocompleteRequest, Suggestion } from '@/types';

interface EditorState {
  cursorPosition: number;
  selectedText: string;
  suggestions: Suggestion[];
  isFetchingSuggestions: boolean;
  showSuggestions: boolean;
  fontSize: number;
  theme: 'vs-dark' | 'light';
  minimap: boolean;
  lineNumbers: boolean;
}

const initialState: EditorState = {
  cursorPosition: 0,
  selectedText: '',
  suggestions: [],
  isFetchingSuggestions: false,
  showSuggestions: false,
  fontSize: 14,
  theme: 'vs-dark',
  minimap: true,
  lineNumbers: true,
};

// Async thunks
export const fetchAutocompleteSuggestions = createAsyncThunk(
  'editor/fetchSuggestions',
  async (request: AutocompleteRequest, { rejectWithValue }) => {
    try {
      const response = await apiService.getAutocompleteSuggestions(request);
      return response.suggestions;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch suggestions');
    }
  }
);

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setCursorPosition: (state, action: PayloadAction<number>) => {
      state.cursorPosition = action.payload;
    },

    setSelectedText: (state, action: PayloadAction<string>) => {
      state.selectedText = action.payload;
    },

    setSuggestions: (state, action: PayloadAction<Suggestion[]>) => {
      state.suggestions = action.payload;
    },

    setShowSuggestions: (state, action: PayloadAction<boolean>) => {
      state.showSuggestions = action.payload;
    },

    clearSuggestions: (state) => {
      state.suggestions = [];
      state.showSuggestions = false;
    },

    setFontSize: (state, action: PayloadAction<number>) => {
      state.fontSize = action.payload;
    },

    setTheme: (state, action: PayloadAction<'vs-dark' | 'light'>) => {
      state.theme = action.payload;
    },

    toggleMinimap: (state) => {
      state.minimap = !state.minimap;
    },

    toggleLineNumbers: (state) => {
      state.lineNumbers = !state.lineNumbers;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAutocompleteSuggestions.pending, (state) => {
        state.isFetchingSuggestions = true;
      })
      .addCase(fetchAutocompleteSuggestions.fulfilled, (state, action) => {
        state.isFetchingSuggestions = false;
        state.suggestions = action.payload;
        state.showSuggestions = action.payload.length > 0;
      })
      .addCase(fetchAutocompleteSuggestions.rejected, (state) => {
        state.isFetchingSuggestions = false;
        state.suggestions = [];
        state.showSuggestions = false;
      });
  },
});

export const {
  setCursorPosition,
  setSelectedText,
  setSuggestions,
  setShowSuggestions,
  clearSuggestions,
  setFontSize,
  setTheme,
  toggleMinimap,
  toggleLineNumbers,
} = editorSlice.actions;

export default editorSlice.reducer;