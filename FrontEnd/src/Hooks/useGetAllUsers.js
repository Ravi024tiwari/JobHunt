import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
// Is hook ko Redux ki zaroorat nahi hai, yeh self-contained hai
// (taaki loading state conflict na kare)

export const useFetchAllUsers = () => {
  // 1. All state is now local to this hook
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. We define the fetch logic
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        'http://localhost:8080/api/v1/get-all-user', // Backend endpoint
        { withCredentials: true }
      );
      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch users';
      setError(message);
      toast.error(message);
    } finally {
      // 3. This will run no matter what (success or error)
      setLoading(false);
    }
  }, []); // useCallback ensures this function doesn't change on re-renders

  // 4. Run the fetch logic when the hook is first used
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]); // It will run once on mount

  // 5. Return the state AND the refetch function
  return { users, loading, error, refetch: fetchUsers };
};