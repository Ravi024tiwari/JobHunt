import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
// Redux hooks aur actions ko import karein
import { useDispatch, useSelector } from 'react-redux';
import {
  jobSetLoading,
  setJobs,
  jobSetError,
} from '../redux/jobSlice.js'; // Aapka path

export const useFetchAllJobs = () => {
  const dispatch = useDispatch();
  
  // Data ko local state ki jagah Redux store se lein
  const { jobs, loading, error } = useSelector((state) => state.job);//here we get all job

  // Fetch logic ko define karein
  const fetchJobs = useCallback(async () => {
    dispatch(jobSetLoading(true)); // Action dispatch karein
    try {
      const response = await axios.get(
        'http://localhost:8080/api/v1/getallJobs', // Saari jobs ka URL
        { withCredentials: true }
      );
      if (response.data.success) {
        // Data ko Redux mein dispatch karein
        dispatch(setJobs(response.data.data));
      } else {
        dispatch(jobSetError(response.data.message || 'Failed to fetch jobs'));
        toast.error(response.data.message || 'Failed to fetch jobs');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch jobs';
      // Error ko Redux mein dispatch karein
      dispatch(jobSetError(message));
      toast.error(message);
    }
  }, [dispatch]);

  // Data tabhi fetch karein jab Redux mein data na ho
  useEffect(() => {
    if (jobs.length === 0) {
      fetchJobs();
    }
  }, [jobs.length, fetchJobs]);//jab bhi kuch chaange hoga to ye call hoga

  // Redux state aur refetch function ko return karein
  return { jobs, loading, error, refetch: fetchJobs };
};