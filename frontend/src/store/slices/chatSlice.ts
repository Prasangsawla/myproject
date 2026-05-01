import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ChatState {
  messages: ChatMessage[];
  loading: boolean;
  extractedData: any | null;
  readyToSave: boolean;
  interactionDraft: any | null;
  sessionId: string;
}

const initialState: ChatState = {
  messages: [],
  loading: false,
  extractedData: null,
  readyToSave: false,
  interactionDraft: null,
  sessionId: `session_${Date.now()}`,
};

export const sendChatMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ content, hcpId, history }: { content: string; hcpId?: number; history: ChatMessage[] }) => {
    const messages = [
      ...history.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content }
    ];
    const res = await axios.post(`${API_BASE}/chat/message`, {
      messages,
      hcp_id: hcpId,
    });
    return res.data;
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addUserMessage(state, action: PayloadAction<string>) {
      state.messages.push({
        id: `msg_${Date.now()}`,
        role: 'user',
        content: action.payload,
        timestamp: new Date().toISOString(),
      });
    },
    clearChat(state) {
      state.messages = [];
      state.extractedData = null;
      state.readyToSave = false;
      state.interactionDraft = null;
      state.sessionId = `session_${Date.now()}`;
    },
    setExtractedData(state, action: PayloadAction<any>) {
      state.extractedData = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => { state.loading = true; })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push({
          id: `ai_${Date.now()}`,
          role: 'assistant',
          content: action.payload.response,
          timestamp: new Date().toISOString(),
        });
        if (action.payload.extracted_data) {
          state.extractedData = action.payload.extracted_data;
        }
        state.readyToSave = action.payload.ready_to_save || false;
        if (action.payload.interaction_draft) {
          state.interactionDraft = action.payload.interaction_draft;
        }
      })
      .addCase(sendChatMessage.rejected, (state) => {
        state.loading = false;
        state.messages.push({
          id: `err_${Date.now()}`,
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date().toISOString(),
        });
      });
  },
});

export const { addUserMessage, clearChat, setExtractedData } = chatSlice.actions;
export default chatSlice.reducer;
