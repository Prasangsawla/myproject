import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export interface HCP {
  id: number;
  name: string;
  specialty?: string;
  institution?: string;
  email?: string;
  phone?: string;
  territory?: string;
  npi?: string;
  prescriber_tier?: string;
}

interface HCPState {
  hcps: HCP[];
  selectedHCP: HCP | null;
  loading: boolean;
}

const initialState: HCPState = {
  hcps: [],
  selectedHCP: null,
  loading: false,
};

export const fetchHCPs = createAsyncThunk('hcp/fetchAll', async () => {
  const res = await axios.get(`${API_BASE}/hcp`);
  return res.data;
});

const hcpSlice = createSlice({
  name: 'hcp',
  initialState,
  reducers: {
    selectHCP(state, action) {
      state.selectedHCP = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHCPs.pending, (state) => { state.loading = true; })
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.loading = false;
        state.hcps = action.payload;
      });
  },
});

export const { selectHCP } = hcpSlice.actions;
export default hcpSlice.reducer;
