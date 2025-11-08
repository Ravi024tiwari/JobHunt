// File: src/store/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

// Shuruaati state, user logged-in nahi hai
const initialState = {
  user: null, // Yahaan user ka data store hoga (e.g., { _id, name, email, role })
  loading: false,
  error: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  // Reducers woh functions hain jo state ko change karte hain
  reducers: {
    // Action jab API call shuru hogi
    setLoading: (state,action) => {
      state.loading = action.payload;
      state.error = null;
    },
    // Action jab login/register successful hoga
    setUser: (state, action) => {
      state.user = action.payload; // User data ko state mein save karo
      state.loading = false;
      state.error = null;
    },
    // Action jab login/register fail hoga
    setError: (state, action) => {
      state.loading = false;
      state.error = action.payload; // Error message ko save karo
    },
    // Action jab user logout karega
    logoutUser: (state) => {
      state.user = null; // User data ko clear kar do
      state.loading = false;
      state.error = null;
    },
  },
});

// Actions ko export karein taaki components unhein use kar sakein
export const { setLoading, setUser, setError, logoutUser } = authSlice.actions;

// Reducer ko export karein taaki store use import kar sake
export default authSlice.reducer;