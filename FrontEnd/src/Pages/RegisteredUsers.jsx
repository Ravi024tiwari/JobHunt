import React from 'react';
// Aapke import paths
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setLoading, setError } from '../redux/authSlice.js';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Users, Trash2, UserCheck } from 'lucide-react';

// Naya hook import karein
import { useFetchAllUsers } from '../Hooks/useGetAllUsers.js'; // Path check karein

// Helper function
const getFallbackLetter = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const RegisteredUsers = () => {
  const dispatch = useDispatch();
  
  // Hook se data lein
  const { users, loading: pageLoading, error, refetch } = useFetchAllUsers();
  
  // Global auth loading (delete button ke liye)
  const { loading: authLoading, user: loggedInUser } = useSelector((state) => state.auth);

  // --- Delete User Logic ---
  const handleDelete = async (userId) => {
    // Check: Admin ko khud ko delete karne se rokna
    if (userId === loggedInUser._id) {
      toast.error('You cannot delete your own account.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }
    
    dispatch(setLoading(true));
    try {
      const response = await axios.delete(
        `http://localhost:8080/api/v1/delete-user/${userId}`, // Backend URL
        { withCredentials: true }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        refetch(); // List ko refresh karein
      } else {
        toast.error(response.data.message || 'Failed to delete user');
      }
      dispatch(setLoading(false));
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete user';
      dispatch(setError(message));
      toast.error(message);
    }
  };


  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* --- Section 1: Header --- */}
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 bg-white/80 backdrop-blur-sm border-slate-200/50 shadow-sm hover:bg-white"
            asChild
          >
            <Link to="/admin/dashboard">
              <ArrowLeft className="h-5 w-5 text-indigo-600" />
            </Link>
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Manage Users
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              View and manage all registered users on the portal.
            </p>
          </div>
        </div>

        {/* --- Section 2: Users Table --- */}
        <Card className="border-slate-200/50 shadow-xl bg-white/90 backdrop-blur-sm overflow-hidden">
          <CardHeader className="bg-linear-to-r from-slate-50 to-blue-50/50 border-b border-slate-200/50 pb-4">
            <CardTitle className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-600" />
              Registered Users List
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80 border-b border-slate-200 hover:bg-slate-50/80">
                    <TableHead className="pl-6 py-4 font-semibold text-slate-700">User</TableHead>
                    <TableHead className="py-4 font-semibold text-slate-700">Email</TableHead>
                    <TableHead className="py-4 font-semibold text-slate-700">Role</TableHead>
                    <TableHead className="text-right pr-6 py-4 font-semibold text-slate-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageLoading ? (
                    <TableRow>
                      <TableCell colSpan="4" className="h-64">
                        <div className="flex justify-center items-center">
                          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan="4" className="h-64">
                        <div className="flex flex-col items-center justify-center gap-3 text-slate-500">
                          <Users className="h-12 w-12 text-slate-400" />
                          <h3 className="text-lg font-semibold text-slate-700">No Users Found</h3>
                          <p className="text-sm text-slate-500">There are no users registered yet.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow key={user._id} className="border-b border-slate-100 hover:bg-gray-50/50">
                        {/* User */}
                        <TableCell className="pl-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 ring-2 ring-slate-200 ring-offset-2">
                              <AvatarImage src={user.profilePictureUrl} alt={user.name} />
                              <AvatarFallback>{getFallbackLetter(user.name)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-slate-900">{user.name}</span>
                          </div>
                        </TableCell>
                        
                        {/* Email */}
                        <TableCell className="py-4 text-slate-600">{user.email}</TableCell>
                        
                        {/* Role */}
                        <TableCell className="py-4">
                          <Badge 
                            variant={user.role === 'admin' ? 'default' : 'secondary'}
                            className={user.role === 'admin' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}
                          >
                            {user.role}
                          </Badge>
                        </TableCell>
                        
                        {/* Actions */}
                        <TableCell className="text-right pr-6 py-4">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300"
                            onClick={() => handleDelete(user._id)}
                            // Disable karein agar auth action chal raha hai YA yeh user khud hai
                            disabled={authLoading || user._id === loggedInUser._id} 
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RegisteredUsers;