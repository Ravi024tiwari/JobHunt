import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useDispatch, useSelector } from 'react-redux';
// Job slice ka istemaal karein
import {
  jobSetLoading,
  setJobs,
  jobSetError,
} from '../redux/jobSlice.js'; // Aapka path

export const useFetchMyJobs = () => {
  const dispatch = useDispatch();
  
  // Hum 'job' slice ka istemaal kar rahe hain
  const { jobs, loading, error } = useSelector((state) => state.job);
  const { user } = useSelector((state) => state.auth);

  const fetchMyJobs = useCallback(async () => {
    dispatch(jobSetLoading(true));
    try {
      const response = await axios.get(
        'http://localhost:8080/api/v1/my-jobs', // Sirf admin ki jobs
        { withCredentials: true }
      );
      if (response.data.success) {
        dispatch(setJobs(response.data.data));
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch jobs';
      dispatch(jobSetError(message));
      toast.error(message);
    }
  }, [dispatch]);

  // Jab user change ho (login ho), tab fetch karein
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchMyJobs();
    }
  }, [user, fetchMyJobs]);

  return { myJobs: jobs, loading, error, refetch: fetchMyJobs };//here we get all the jobs created by that logged in admin ...
};