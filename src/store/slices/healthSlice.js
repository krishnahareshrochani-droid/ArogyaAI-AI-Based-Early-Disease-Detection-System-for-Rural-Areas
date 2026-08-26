import { createSlice } from '@reduxjs/toolkit';

/**
 * Health records & active screening state.
 * Records are persisted to local SQLite (see services/database.js);
 * this slice mirrors the in-memory copy for fast UI rendering.
 */
const initialState = {
  records: [], // list of completed assessments
  currentScreening: null, // { disease, inputs, method }
  nearbyCache: { updatedAt: null, centres: [] },
};

const healthSlice = createSlice({
  name: 'health',
  initialState,
  reducers: {
    startScreening(state, action) {
      state.currentScreening = { ...action.payload, startedAt: new Date().toISOString() };
    },
    updateScreeningInputs(state, action) {
      if (state.currentScreening) {
        state.currentScreening.inputs = { ...state.currentScreening.inputs, ...action.payload };
      }
    },
    finishScreening(state) {
      state.currentScreening = null;
    },
    addRecord(state, action) {
      state.records.unshift(action.payload);
    },
    setRecords(state, action) {
      state.records = action.payload;
    },
    cacheNearby(state, action) {
      state.nearbyCache = { updatedAt: new Date().toISOString(), centres: action.payload };
    },
  },
});

export const {
  startScreening,
  updateScreeningInputs,
  finishScreening,
  addRecord,
  setRecords,
  cacheNearby,
} = healthSlice.actions;

export default healthSlice.reducer;
