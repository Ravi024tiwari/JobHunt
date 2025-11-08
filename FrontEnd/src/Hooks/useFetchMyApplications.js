import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useDispatch, useSelector } from 'react-redux';
import {
  applicationSetLoading,
  setApplications,
  applicationSetError,
} from '../redux/applicationSlice.js'; // Aapka path

export const useFetchMyApplications = () => {
  const dispatch = useDispatch();
  
  // Data ko Redux store se lein
  const { applications, loading, error } = useSelector((state) => state.applications);
  // Yeh check karein ki user logged-in hai ya nahi
  const { user } = useSelector((state) => state.auth);

  const fetchApplications = useCallback(async () => {
    dispatch(applicationSetLoading(true));
    try {
      const response = await axios.get(
        'http://localhost:8080/api/v1/my-applications',
        { withCredentials: true }
      );
      if (response.data.success) {
        dispatch(setApplications(response.data.data));
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch applications';
      dispatch(applicationSetError(message));
      // Yeh toast dikhana zaroori nahi, optional hai
      // toast.error(message); 
    }
  }, [dispatch]);

  // Data tabhi fetch karein jab user logged-in ho
  // Aur applications pehle se loaded na hon
  useEffect(() => {
    if (user && applications.length === 0) {
      fetchApplications();
    }
  }, [user, applications.length, fetchApplications]); // Jab bhi user change ho, check karein

  // Redux state aur refetch function ko return karein
  return { applications, loading, error, refetch: fetchApplications };
};