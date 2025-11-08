import React from 'react';
// Aapke import paths
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Link } from 'react-router-dom';
import { User, FileText, Search } from 'lucide-react'; // Icons
import { useSelector } from 'react-redux';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '../components/ui/avatar'; // Aapka path

// Helper function
const getFallbackLetter = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const UserDashboard = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="space-y-8 p-6 md:p-8 bg-gray-50/70 rounded-lg shadow-sm">
      {/* --- Section 1: Welcome Header --- */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">My Dashboard</h1>
          <p className="text-lg text-gray-600">
            Welcome back, {user ? user.name.split(' ')[0] : 'User'}!
          </p>
        </div>
        
        {user && (
          <Avatar className="h-14 w-14">
            <AvatarImage 
              src={user.profilePictureUrl} 
              alt={user.name} 
            />
            <AvatarFallback className="text-xl bg-linear-to-br from-indigo-600 to-blue-600 text-white font-medium">
              {getFallbackLetter(user.name)}
            </AvatarFallback>
          </Avatar>
        )}
      </div>

      {/* --- Section 2: Quick Actions --- */}
      <h2 className="text-2xl font-semibold">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Action 1: Find Jobs */}
        <Link to="/">
          <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-blue-50 via-white to-indigo-50 hover:from-blue-100 hover:to-indigo-100">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-3 rounded-xl bg-linear-to-br from-blue-100 to-indigo-100 group-hover:from-blue-200 group-hover:to-indigo-200 transition-colors shadow-sm">
                <Search className="h-10 w-10 text-blue-600 group-hover:text-blue-700 transition-colors" />
              </div>
              <div>
                <CardTitle className="text-blue-900 group-hover:text-blue-950 transition-colors">Find New Jobs</CardTitle>
                <CardDescription className="text-blue-600 group-hover:text-blue-700 transition-colors">Search and filter openings.</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>

        {/* Action 2: My Applications (Aapka updated link) */}
        <Link to="/my-applications">
          <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-emerald-50 via-white to-teal-50 hover:from-emerald-100 hover:to-teal-100">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-3 rounded-xl bg-linear-to-br from-emerald-100 to-teal-100 group-hover:from-emerald-200 group-hover:to-teal-200 transition-colors shadow-sm">
                <FileText className="h-10 w-10 text-emerald-600 group-hover:text-emerald-700 transition-colors" />
              </div>
              <div>
                <CardTitle className="text-emerald-900 group-hover:text-emerald-950 transition-colors">My Applications</CardTitle>
                <CardDescription className="text-emerald-600 group-hover:text-emerald-700 transition-colors">Check your application status.</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
        
        {/* Action 3: My Profile */}
        <Link to="/profile">
          <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 cursor-pointer border-0 bg-linear-to-br from-purple-50 via-white to-pink-50 hover:from-purple-100 hover:to-pink-100">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-3 rounded-xl bg-linear-to-br from-purple-100 to-pink-100 group-hover:from-purple-200 group-hover:to-pink-200 transition-colors shadow-sm">
                <User className="h-10 w-10 text-purple-600 group-hover:text-purple-700 transition-colors" />
              </div>
              <div>
                <CardTitle className="text-purple-900 group-hover:text-purple-950 transition-colors">Update Profile</CardTitle>
                <CardDescription className="text-purple-600 group-hover:text-purple-700 transition-colors">Update your skills and info.</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default UserDashboard;