import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export interface Interaction {
  id?: number;
  hcp_id: number;
  interaction_type: string;
  interaction_date: string;
  location?: string;
  products_discussed: string[];
  topics_covered: string[];
  samples_provided: { product: string; quantity: number }[];
  outcome?: string;
  next_steps?: string;
  notes?: string;
  ai_summary?: string;
  follow_up_date?: string;
}

interface InteractionState {
  interactions: Interaction[];
  currentDraft: Partial<Interaction>;
  loading: boolean;
  error: string | null;
  saveSuccess: boolean;
  logMode: 'form' | 'chat';
}

const initialState: InteractionState = {
  interactions: [],
  currentDraft: {
    products_discussed: [],
    topics_covered: [],
    samples_provided: [],
  },
  loading: false,
  error: null,
  saveSuccess: false,
  logMode: 'form',
};

export const fetchInteractions = createAsyncThunk(
  'interaction/fetchAll',
  async (hcpId?: number) => {
    const params = hcpId ? { hcp_id: hcpId } : {};
    const res = await axios.get(`${API_BASE}/interactions`, { params });
    return res.data;
  }
);

export const saveInteraction = createAsyncThunk(
  'interaction/save',
  async (interaction: Partial<Interaction>, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${API_BASE}/interactions`, interaction);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to save');
    }
  }
);

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    setLogMode(state, action: PayloadAction<'form' | 'chat'>) {
      state.logMode = action.payload;
    },
    updateDraft(state, action: PayloadAction<Partial<Interaction>>) {
      state.currentDraft = { ...state.currentDraft, ...action.payload };
    },
    resetDraft(state) {
      state.currentDraft = {
        products_discussed: [],
        topics_covered: [],
        samples_provided: [],
      };
      state.saveSuccess = false;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => { state.loading = true; })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false;
        state.interactions = action.payload;
      })
      .addCase(saveInteraction.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(saveInteraction.fulfilled, (state, action) => {
        state.loading = false;
        state.saveSuccess = true;
        state.interactions.unshift(action.payload);
        state.currentDraft = { products_discussed: [], topics_covered: [], samples_provided: [] };
      })
      .addCase(saveInteraction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setLogMode, updateDraft, resetDraft, clearError } = interactionSlice.actions;
export default interactionSlice.reducer;
