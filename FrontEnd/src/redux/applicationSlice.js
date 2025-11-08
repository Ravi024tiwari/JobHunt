import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  applications: [], // Yahaan user ki saari applications store hongi
  loading: false,
  error: null,
};

export const applicationSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    applicationSetLoading: (state, action) => {
      state.loading = action.payload;
      state.error = null;
    },
    // Action jab saari applications fetch hongi
    setApplications: (state, action) => {
      state.applications = action.payload;
      state.loading = false;
      state.error = null;
    },
    // Action jab user nayi job apply karega
    addApplication: (state, action) => {
      state.applications.push(action.payload);
      state.loading = false;
    },
    // Action jab user application delete karega (future ke liye)
    removeApplication: (state, action) => {
      state.applications = state.applications.filter(
        (app) => app._id !== action.payload // payload mein application ID hogi
      );
      state.loading = false;
    },
    applicationSetError: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    // Jab user logout kare, applications ko clear kar dein
    clearApplications: (state) => {
      state.applications = [];
      state.loading = false;
      state.error = null;
    }
  },
});

export const {
  applicationSetLoading,
  setApplications,
  addApplication,
  removeApplication,
  applicationSetError,
  clearApplications, // Ise hum Navbar logout mein call karenge
} = applicationSlice.actions;

export default applicationSlice.reducer;