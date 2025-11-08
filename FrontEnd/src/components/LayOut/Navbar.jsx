import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
// Zaroori: Aapka path hamare plan ke hisaab se '@/' alias use karega
// Agar aapne alias set nahi kiya hai, toh path ko '../store/authSlice' karein
import { logoutUser, setLoading, setError } from '../../redux/authSlice.js'; 
import { Button,buttonVariants } from '../ui/button'; 
import { LogOut, LayoutDashboard, UserPlus, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils'; // shadcn ka helper function

import { clearApplications } from '@/redux/applicationSlice.js';
import { setCompanies } from '@/redux/companySlice.js';
import { toast } from 'sonner';
//import persistor from "../../redux/store.js"
import { persistor } from '@/redux/store.js';
import axios from 'axios';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    dispatch(setLoading(true));
    try {
      await axios.post(
        'http://localhost:8080/api/v1/logout',
        {},
        { withCredentials: true }
      );
      dispatch(logoutUser());
      dispatch(clearApplications())
      dispatch(setCompanies([]))//here we set all the companies to be empty
      dispatch(setLoading(false))
      await persistor.purge();
      navigate('/');
     toast.success('Logged out successfully');

    } catch (error) {
      console.error('Logout failed:', error);
      dispatch(setError('Logout failed. Please try again.'));
      dispatch(logoutUser());
      await persistor.purge();
      navigate('/');
    }
  };

  const dashboardLink = user?.role === 'admin' ? '/admin/dashboard' : '/dashboard';

  // Active NavLink ke liye helper function
  const getNavLinkClass = ({ isActive, variant = 'ghost' }) => {
    const activeClass = 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200';
    return cn(
      buttonVariants({ variant: isActive ? 'secondary' : variant, size: 'sm' }),
      isActive && variant === 'ghost' ? activeClass : '',
      'cursor-pointer transition-all duration-200 hover:scale-105 shrink-0'
    );
  };

  return (
    <nav
      className="backdrop-blur-sm bg-white/90 border-b sticky top-0 z-50 transition-shadow duration-300"
      style={{ boxShadow: '0 10px 30px rgba(79,70,229,0.10), 0 2px 8px rgba(15,23,42,0.06)' }}
    >
      <div className="container mx-auto px-3 py-3 sm:px-4 sm:py-4 flex flex-wrap sm:flex-nowrap justify-between items-center gap-2">
        {/* --- Logo --- */}
        <NavLink to="/" className="text-2xl font-bold text-gray-900 hover:scale-105 transition-transform duration-200">
          Job<span className="text-indigo-600 hover:text-indigo-700">Hunt</span>
        </NavLink>

        {/* --- Links (Logged In ya Logged Out) --- */}
        <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4 overflow-x-auto whitespace-nowrap min-w-0">
          {user ? (
            // --- Logged-In State ---
            <>
              <span className="hidden sm:inline text-sm font-medium bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Welcome, {user.name.split(' ')[0]}!
              </span>
              
              <NavLink 
                to={dashboardLink} 
                className={({isActive}) => cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'border-indigo-400 hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-200 hover:shadow-md',
                  isActive && 'bg-indigo-50 ring-2 ring-indigo-200 text-indigo-700'
                )}
              >
                <LayoutDashboard className="mr-0 sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </NavLink>

              <Button 
                onClick={handleLogout} 
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-all duration-200 hover:shadow-sm'
                )}
              >
                <LogOut className="mr-0 sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : (
            // --- Logged-Out State ---
            <>
              <NavLink 
                to="/login" 
                className={({isActive}) => cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  'hover:bg-indigo-50 hover:text-indigo-600 transition-all duration-200 hover:shadow-sm',
                  isActive && 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200'
                )}
              >
                <LogIn className="mr-2 h-4 w-4" />
                Login
              </NavLink>

              <NavLink 
                to="/register" 
                className={({isActive}) => cn(
                  buttonVariants({ variant: 'default', size: 'sm' }),
                  'bg-linear-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white border-none shadow-md hover:shadow-2xl transition-all duration-200',
                  isActive && 'ring-2 ring-indigo-200 ring-offset-2'
                )}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Register
              </NavLink>
              
              <NavLink 
                to="/admin-login"
                className={({isActive}) => cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'border-blue-300 text-blue-600 hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 transition-all duration-200 hover:shadow-sm',
                  isActive && 'bg-blue-50 ring-2 ring-blue-200 text-blue-700'
                )}
              >
                Admin
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;