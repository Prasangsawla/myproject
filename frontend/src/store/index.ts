import { configureStore } from '@reduxjs/toolkit';
import interactionReducer from './slices/interactionSlice';
import hcpReducer from './slices/hcpSlice';
import chatReducer from './slices/chatSlice';

export const store = configureStore({
  reducer: {
    interaction: interactionReducer,
    hcp: hcpReducer,
    chat: chatReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
