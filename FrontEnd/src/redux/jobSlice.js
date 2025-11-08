import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  jobs: [],
  loading: false,
  error: null,
};

export const jobSlice = createSlice({
  name: 'job',
  initialState,
  reducers: {
    jobSetLoading: (state, action) => {
      state.loading = action.payload;
      state.error = null;
    },
    setJobs: (state, action) => {
      state.jobs = action.payload;
      state.loading = false;
      state.error = null;
    },
    addJob: (state, action) => {
      state.jobs.push(action.payload);
      state.loading = false;
    },
    jobSetError: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateJob: (state, action) => {
      const updatedJob = action.payload;
      const index = state.jobs.findIndex((job) => job._id === updatedJob._id);
      if (index !== -1) {
        state.jobs[index] = updatedJob; // Puraani job ko nayi se replace karo
      }
      state.loading = false;
    },
    clearJobs:(state)=>{
       state.jobs=[],
       state.loading=false,
       state.error=null
    }
    // Hum baad mein update/delete actions add kar sakte hain
  },
});

export const {
  jobSetLoading,
  setJobs,
  addJob,
  jobSetError,
  updateJob,
  clearJobs
} = jobSlice.actions;

export default jobSlice.reducer;