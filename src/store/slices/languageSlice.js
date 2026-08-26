import { createSlice } from '@reduxjs/toolkit';
import { setLanguage as applyLanguage } from '../../i18n';

const initialState = {
  code: 'en',
};

const languageSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {
    setLanguage(state, action) {
      state.code = action.payload;
      applyLanguage(action.payload);
    },
  },
});

export const { setLanguage } = languageSlice.actions;
export default languageSlice.reducer;
