import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notificationsEnabled: false,
  fontSize: 18, // base body size (sp)
  highContrast: false,
  lastSyncAt: null,
  syncStatus: 'idle', // idle | syncing | success | error
  pendingUploads: 0,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setNotifications(state, action) {
      state.notificationsEnabled = action.payload;
    },
    setFontSize(state, action) {
      state.fontSize = action.payload;
    },
    setHighContrast(state, action) {
      state.highContrast = action.payload;
    },
    setSyncStatus(state, action) {
      state.syncStatus = action.payload;
    },
    setLastSyncAt(state, action) {
      state.lastSyncAt = action.payload;
    },
    setPendingUploads(state, action) {
      state.pendingUploads = action.payload;
    },
  },
});

export const {
  setNotifications,
  setFontSize,
  setHighContrast,
  setSyncStatus,
  setLastSyncAt,
  setPendingUploads,
} = settingsSlice.actions;

export default settingsSlice.reducer;
