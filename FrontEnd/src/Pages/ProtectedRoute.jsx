import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react'; // Spinner ke liye

// Yeh component props mein 'adminOnly' jaisa ek prop le sakta hai
// Ya hum ise specific roles ke liye check karwa sakte hain
const ProtectedRoute = ({ adminOnly }) => {
  const { user, loading } = useSelector((state) => state.auth);//yha se logged in user ka data 
  // nikaal liya

  // 1. Check karein agar state abhi load ho rahi hai (redux-persist se)
  //    Ya agar humne manually loading = true set kiya hai
  if (loading) {
    // Page load hote hi agar loading true hai, toh spinner dikhayein
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-indigo-600" />
      </div>
    );
  }

  // 2. Check karein ki user logged-in hai ya nahi
  if (!user) {
    // Agar logged-in nahi hai, toh login page par bhej dein
    return <Navigate to="/login" replace />;
  }

  // 3. Check karein ki kya yeh route 'admin' ke liye hai?
  if (adminOnly && user.role !== 'admin') {
    // User logged-in hai, lekin admin nahi hai
    // Use homepage par bhej dein
    return <Navigate to="/" replace />;
  }
  
  // 4. Agar user logged-in hai (aur agar zaroori tha, toh admin bhi hai)
  return <Outlet />; // Dashboard jaisa child component render karein
};

export default ProtectedRoute;