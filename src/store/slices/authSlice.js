import { createSlice } from '@reduxjs/toolkit';

/**
 * Authentication & profile state.
 * In anonymous mode, no personally identifiable information is stored.
 * Cloud sync consent is explicit and off by default (DPDP Act 2023 compliant).
 */
const initialState = {
  isAuthenticated: false,
  isAnonymous: true, // privacy-first default
  profile: {
    age: null,
    gender: null,
    district: null,
  },
  cloudSyncConsent: false, // must be explicitly granted
  consentTimestamp: null,
  hasSeenOnboarding: false,
  asha: {
    isAsha: false,
    workerId: null,
    village: null,
    name: null,
  },
  lastDataAccessLog: [], // audit log of data access events
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setOnboardingSeen(state, action) {
      state.hasSeenOnboarding = action.payload;
    },
    setProfile(state, action) {
      state.profile = { ...state.profile, ...action.payload };
    },
    setAnonymous(state, action) {
      state.isAnonymous = action.payload;
    },
    grantCloudSyncConsent(state) {
      state.cloudSyncConsent = true;
      state.consentTimestamp = new Date().toISOString();
    },
    revokeCloudSyncConsent(state) {
      state.cloudSyncConsent = false;
    },
    loginAsha(state, action) {
      state.asha = { isAsha: true, ...action.payload };
    },
    logoutAsha(state) {
      state.asha = { isAsha: false, workerId: null, village: null, name: null };
    },
    addDataAccessLog(state, action) {
      state.lastDataAccessLog.unshift({
        ...action.payload,
        at: new Date().toISOString(),
      });
      // keep last 50 entries on device
      if (state.lastDataAccessLog.length > 50) {
        state.lastDataAccessLog = state.lastDataAccessLog.slice(0, 50);
      }
    },
    resetAll(state) {
      return { ...initialState };
    },
  },
});

export const {
  setOnboardingSeen,
  setProfile,
  setAnonymous,
  grantCloudSyncConsent,
  revokeCloudSyncConsent,
  loginAsha,
  logoutAsha,
  addDataAccessLog,
  resetAll,
} = authSlice.actions;

export default authSlice.reducer;
