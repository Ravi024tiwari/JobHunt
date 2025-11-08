import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  companies: [],
  loading: false,
  error: null,
};

export const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    // Action jab API call shuru hogi
    companySetLoading: (state, action) => {
      state.loading = action.payload; // action.payload will be true/false
      state.error = null;
    },
    // Action jab fetch successful hoga
    setCompanies: (state, action) => {
      state.companies = action.payload;
      state.loading = false;
      state.error = null;
    },
    //update company
    updateCompany: (state, action) => {
      // Puraani company ko find karo aur use nayi data se replace kar do
      const index = state.companies.findIndex(
        (company) => company._id === action.payload._id
      );
      if (index !== -1) {
        state.companies[index] = action.payload;
      }
      state.loading = false;
    },
    // Action jab API call fail hogi
    companySetError: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    // Action jab hum ek company add karte hain (taaki list update ho)
    addCompany: (state, action) => {
      state.companies.push(action.payload);
      state.loading = false;
    },
    // Action jab hum ek company delete karte hain
    removeCompany: (state, action) => {
      state.companies = state.companies.filter(
        (company) => company._id !== action.payload // payload mein company ID hogi
      );
      state.loading = false;
    },
    clearCompany:(state)=>{
      state.companies=[],
      state.loading=false
      state.error=null
    }

  },
});

export const {
  companySetLoading,
  setCompanies,
  companySetError,
  addCompany,
  removeCompany,
  updateCompany,
  clearCompany
} = companySlice.actions;

export default companySlice.reducer;