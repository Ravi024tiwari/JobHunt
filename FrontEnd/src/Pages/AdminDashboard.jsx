import React, { useState, useEffect } from 'react'; // <-- useState aur useEffect add kiye gaye
// Aapke import paths
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Building, Briefcase, Users, LineChart, LogOut, User, Loader2 } from 'lucide-react'; // <-- Loader2
import { useSelector, useDispatch } from 'react-redux';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '../components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Button } from '../components/ui/button';
import { logoutUser, setLoading, setError } from '../redux/authSlice.js';
import { clearApplications } from '../redux/applicationSlice.js';
import { clearCompany } from '../redux/companySlice.js';
import { clearJobs } from '../redux/jobSlice.js';
import { persistor } from '../redux/store.js';
import axios from 'axios'; // <-- API call ke liye
import { toast } from 'sonner';

// Helper function
const getFallbackLetter = (name) => {
  if (!name) return 'A';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // --- 1. Stats ke liye Local State ---
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // --- 2. Stats Fetch karne ke liye useEffect ---
  useEffect(() => {
    const fetchStats = async () => {
      setStatsLoading(true);
      try {
        // Backend API ko call karein
        const response = await axios.get(
          'http://localhost:8080/api/v1/stats', // Hamara naya backend endpoint
          { withCredentials: true }
        );
        if (response.data.success) {
          setStats(response.data.data); // Data ko state mein save karein
        }
      } catch (error) {
        toast.error('Failed to fetch dashboard stats');
      } finally {
        setStatsLoading(false); // Loading band karein
      }
    };
    
    fetchStats();
  }, []); // Empty array `[]` ka matlab hai 'sirf ek baar chalo'

  // Logout handler
  const handleLogout = async () => {
    dispatch(setLoading(true)); // auth slice ka loading
    try {
      await axios.post(
        'http://localhost:8080/api/v1/logout', // Sahi URL
        {},
        { withCredentials: true }
      );
      
      // Saari state clear karein
      dispatch(logoutUser());
      dispatch(clearApplications());
      dispatch(clearCompany());//here we again do the state
      dispatch(clearJobs());
      await persistor.purge();
      
      toast.success('Logged out successfully');
      navigate('/');
      
    } catch (error) {
      const message = error.response?.data?.message || 'Logout failed';
      dispatch(setError(message));
      toast.error(message);
      
      // Fail hone par bhi clear karein
      dispatch(logoutUser());
      dispatch(clearApplications());
      dispatch(clearCompanies());
      dispatch(clearJobs());
      await persistor.purge();
      navigate('/');
    }
  };

  return (
    // Aapka BGColor
    <div className="space-y-8 p-6 md:p-8 bg-gray-50/70 rounded-lg shadow-sm">
      {/* --- Section 1: Welcome Header --- */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-lg text-gray-600">
            Welcome back, {user ? user.name : 'Admin'}!
          </p>
        </div>
        
        {/* Profile Picture Dropdown */}
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="h-14 w-14 cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all">
                <AvatarImage 
                  src={user.profilePictureUrl} 
                  alt={user.name} 
                />
                <AvatarFallback className="text-xl bg-linear-to-br from-indigo-600 to-blue-600 text-white font-medium">
                  {getFallbackLetter(user.name)}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent className="w-64 p-2" align="end">
              <DropdownMenuLabel className="font-semibold text-base p-2">
                <p className="text-gray-900">My Account</p>
                <p className="text-sm font-normal text-gray-500 truncate">{user.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-gray-200" />
              <Link to="/admin/profile" className="block">
                <DropdownMenuItem className="relative flex cursor-pointer items-center rounded-lg px-4 py-2 text-sm outline-none transition-colors focus:bg-indigo-50 focus:text-indigo-600 data-disabled:pointer-events-none data-disabled:opacity-50 hover:bg-gray-100">
                  <div className="bg-indigo-100 rounded-full p-1 mr-2">
                    <User className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">View Profile</p>
                    <p className="text-xs text-gray-500">Manage your account details</p>
                  </div>
                </DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator className="bg-gray-200 my-2" />
              <DropdownMenuItem 
                onClick={handleLogout} 
                className="relative flex cursor-pointer items-center rounded-lg px-4 py-2 text-sm outline-none transition-colors focus:bg-red-50 focus:text-red-600 data-disabled:pointer-events-none data-disabled:opacity-50 hover:bg-red-50 group"
              >
                <div className="bg-red-100 rounded-full p-1 mr-2 group-hover:bg-red-200">
                  <LogOut className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-red-600">Logout</p>
                  <p className="text-xs text-red-500">Sign out of your account</p>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* --- Section 2: Stats Cards (Live Data) --- */}
      <h2 className="text-2xl font-semibold">Portal Stats</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Stat Card 1: Total Jobs */}
        <Card className="group hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-blue-50 via-white to-indigo-50 hover:from-blue-100 hover:to-indigo-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-800 group-hover:text-blue-900 transition-colors">Total Jobs Posted</CardTitle>
            <div className="p-2 rounded-full bg-blue-100 group-hover:bg-blue-200 transition-colors">
              <Briefcase className="h-4 w-4 text-blue-600 group-hover:text-blue-700" />
            </div>
          </CardHeader>
          <CardContent>
            {/* --- Dummy data ko state se replace karein --- */}
            {statsLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-blue-900" />
            ) : (
              <div className="text-2xl font-bold text-blue-900 group-hover:text-blue-950 transition-colors">{stats?.totalJobs}</div>
            )}
            <p className="text-sm text-blue-600 font-medium group-hover:text-blue-700 transition-colors">Total Jobs</p>
          </CardContent>
        </Card>
        
        {/* Stat Card 2: Total Users */}
        <Card className="group hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-purple-50 via-white to-pink-50 hover:from-purple-100 hover:to-pink-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-purple-800 group-hover:text-purple-900 transition-colors">Total Users</CardTitle>
            <div className="p-2 rounded-full bg-purple-100 group-hover:bg-purple-200 transition-colors">
              <Users className="h-4 w-4 text-purple-600 group-hover:text-purple-700" />
            </div>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-purple-900" />
            ) : (
              <div className="text-2xl font-bold text-purple-900 group-hover:text-purple-950 transition-colors">{stats?.totalUsers}</div>
            )}
            <p className="text-sm text-purple-600 font-medium group-hover:text-purple-700 transition-colors">Registered Users</p>
          </CardContent>
        </Card>
        
        {/* Stat Card 3: Total Companies */}
        <Card className="group hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-emerald-50 via-white to-teal-50 hover:from-emerald-100 hover:to-teal-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-800 group-hover:text-emerald-900 transition-colors">Total Companies</CardTitle>
            <div className="p-2 rounded-full bg-emerald-100 group-hover:bg-emerald-200 transition-colors">
              <Building className="h-4 w-4 text-emerald-600 group-hover:text-emerald-700" />
            </div>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-emerald-900" />
            ) : (
              <div className="text-2xl font-bold text-emerald-900 group-hover:text-emerald-950 transition-colors">{stats?.totalCompanies}</div>
            )}
            <p className="text-sm text-emerald-600 font-medium group-hover:text-emerald-700 transition-colors">Active partners</p>
          </CardContent>
        </Card>
        
        {/* Stat Card 4: New Applications */}
        <Card className="group hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-amber-50 via-white to-orange-50 hover:from-amber-100 hover:to-orange-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-800 group-hover:text-amber-900 transition-colors">New Applications</CardTitle>
            <div className="p-2 rounded-full bg-amber-100 group-hover:bg-amber-200 transition-colors">
              <LineChart className="h-4 w-4 text-amber-600 group-hover:text-amber-700" />
            </div>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-amber-900" />
            ) : (
              <div className="text-2xl font-bold text-amber-900 group-hover:text-amber-950 transition-colors">{stats?.newApplications}</div>
            )}
            <p className="text-sm text-amber-600 font-medium group-hover:text-amber-700 transition-colors">Pending review</p>
          </CardContent>
        </Card>
      </div>

      {/* --- Section 3: Quick Actions (Waisa hi rahega) --- */}
      <h2 className="text-2xl font-semibold">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Action 1: Create Job */}
        <Link to="/admin/create-job">
          <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-violet-50 via-fuchsia-50 to-pink-50 hover:from-violet-100 hover:via-fuchsia-100 hover:to-pink-100">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-3 rounded-xl bg-linear-to-br from-violet-100 to-fuchsia-100 group-hover:from-violet-200 group-hover:to-fuchsia-200 transition-colors shadow-sm">
                <PlusCircle className="h-10 w-10 text-violet-600 group-hover:text-violet-700 transition-colors" />
              </div>
              <div>
                <CardTitle className="text-violet-900 group-hover:text-violet-950 transition-colors">Post a New Job</CardTitle>
                <CardDescription className="text-violet-600 group-hover:text-violet-700 transition-colors">Create a new job listing.</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>

        {/* Action 2: Manage Jobs */}
        <Link to="/admin/manage-jobs">
          <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-cyan-50 via-sky-50 to-blue-50 hover:from-cyan-100 hover:via-sky-100 hover:to-blue-100">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-3 rounded-xl bg-linear-to-br from-cyan-100 to-sky-100 group-hover:from-cyan-200 group-hover:to-sky-200 transition-colors shadow-sm">
                <Briefcase className="h-10 w-10 text-cyan-600 group-hover:text-cyan-700 transition-colors" />
              </div>
              <div>
                <CardTitle className="text-cyan-900 group-hover:text-cyan-950 transition-colors">Manage Jobs</CardTitle>
                <CardDescription className="text-cyan-600 group-hover:text-cyan-700 transition-colors">Edit or delete your jobs.</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
        
        {/* Action 3: Manage Companies */}
        <Link to="/admin/manage-companies">
          <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-emerald-50 via-teal-50 to-green-50 hover:from-emerald-100 hover:via-teal-100 hover:to-green-100">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-3 rounded-xl bg-linear-to-br from-emerald-100 to-teal-100 group-hover:from-emerald-200 group-hover:to-teal-200 transition-colors shadow-sm">
                <Building className="h-10 w-10 text-emerald-600 group-hover:text-emerald-700 transition-colors" />
              </div>
              <div>
                <CardTitle className="text-emerald-900 group-hover:text-emerald-950 transition-colors">Manage Companies</CardTitle>
                <CardDescription className="text-emerald-600 group-hover:text-emerald-700 transition-colors">Add, edit, or view companies.</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
        
        {/* Action 4: Manage Users */}
        <Link to="/admin/manage-users">
          <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-amber-50 via-white to-orange-50 hover:from-amber-100 hover:to-orange-100">
            <CardHeader className="flex flex-row items-center gap-4">
               <div className="p-3 rounded-xl bg-linear-to-br from-amber-100 to-orange-100 group-hover:from-amber-200 group-hover:to-orange-200 transition-colors shadow-sm">
                <Users className="h-10 w-10 text-amber-600 group-hover:text-amber-700 transition-colors" />
              </div>
              <div>
                <CardTitle className="text-amber-900 group-hover:text-amber-950 transition-colors">Manage Users</CardTitle>
                <CardDescription className="text-amber-600 group-hover:text-amber-700 transition-colors">View all registered users.</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;