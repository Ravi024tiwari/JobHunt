import { useEffect, useCallback } from 'react'; // useState ki zaroorat nahi hai
import axios from 'axios';
import { toast } from 'sonner';
// --- 1. Redux hooks aur actions ko import karein ---
import { useDispatch, useSelector } from 'react-redux';
import {
  companySetLoading,
  setCompanies,
  companySetError,
} from '../redux/companySlice.js'; // Aapka path

export const useFetchCompanies = () => {
  const dispatch = useDispatch();
  
  // --- 2. Data ko local state ki jagah Redux store se lein ---
  const { companies, loading, error } = useSelector((state) => state.company);

  // 3. Fetch logic ko define karein
  const fetchCompanies = useCallback(async () => {
    dispatch(companySetLoading(true)); // Action dispatch karein
    try {
      const response = await axios.get(
        'http://localhost:8080/api/v1/get-all-companies', // <-- Sahi URL
        { withCredentials: true }
      );
      if (response.data.success) {
        // --- 4. Data ko Redux mein dispatch karein ---
        dispatch(setCompanies(response.data.data));
      } else {
        // Agar backend success: false bhejta hai
        dispatch(companySetError(response.data.message || 'Failed to fetch'));
        toast.error(response.data.message || 'Failed to fetch');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch companies';
      // --- 5. Error ko Redux mein dispatch karein ---
      dispatch(companySetError(message));
      toast.error(message);
    }
  }, [dispatch]); // dependency mein dispatch add karein

  // 6. Data tabhi fetch karein jab Redux mein data na ho
  useEffect(() => {
    if (companies.length === 0) {
      fetchCompanies();
    }
  }, [companies.length, fetchCompanies]); // Yeh hook tabhi chalega jab companies ki length change ho

  // 7. Redux state aur refetch function ko return karein
  return { companies, loading, error, refetch: fetchCompanies };
};