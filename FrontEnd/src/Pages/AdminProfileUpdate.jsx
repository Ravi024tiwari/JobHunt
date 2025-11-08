import React, { useState, useEffect } from 'react';
// Aapke import paths
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../components/ui/form.jsx';
import { Input } from '../components/ui/input.jsx';
import { Separator } from '../components/ui/separator.jsx'; // Naya import
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setLoading, setUser, setError } from '../redux/authSlice.js';
import { toast } from 'sonner';
import { Loader2, Upload, User, Edit } from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '../components/ui/avatar.jsx';

// Helper function
const getFallbackLetter = (name) => {
  if (!name) return 'A';
  return name[0].toUpperCase();
};

const AdminProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((state) => state.auth);

  const [profilePicFile, setProfilePicFile] = useState(null);

  // Form ko Redux state se pre-fill karna
  const form = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  // Jab Redux ka user data change ho, form ko reset karein
  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        email: user.email,
      });
    }
  }, [user, form.reset]);

  // Handler 1: Sirf Text Details update karne ke liye
  const onDetailsSubmit = async (data) => {
    dispatch(setLoading(true));
    try {
      const response = await axios.put(
        'http://localhost:8080/api/v1/update-profile',
        {
          name: data.name,
          email: data.email,
        },
        { withCredentials: true }
      );
      if (response.data.success) {
        dispatch(setUser(response.data.data));
        toast.success('Profile details updated!');
        dispatch(setLoading(false))
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      dispatch(setError(message));
      toast.error(message);
    }
  };

  // Handler 2: Sirf Profile Picture update karne ke liye
  const onPictureSubmit = async (e) => {
    e.preventDefault();
    if (!profilePicFile) {
      toast.error('Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', profilePicFile);

    dispatch(setLoading());
    try {
      const response = await axios.put(
        'http://localhost:8080/api/v1/update-profile',
        formData,
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      if (response.data.success) {
        dispatch(setUser(response.data.data));
        toast.success('Profile picture updated!');
        setProfilePicFile(null);
        dispatch(setLoading(false))
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Upload failed';
      dispatch(setError(message));
      toast.error(message);
    }
  };

  return (
    <div className="space-y-8">
      {/* --- Section 1: Profile Header Card (View Only) --- */}
      <Card className="shadow-lg border-0 bg-linear-to-br from-indigo-50 via-white to-blue-50">
        <CardContent className="flex flex-col md:flex-row items-center gap-6 p-6">
          <Avatar className="h-32 w-32 border-4 border-white shadow-md">
            <AvatarImage 
              src={user?.profilePictureUrl} 
              alt={user?.name} 
              className="object-cover"
            />
            <AvatarFallback className="text-5xl bg-linear-to-br from-indigo-600 to-blue-600 text-white font-medium">
              {getFallbackLetter(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold text-gray-900">{user?.name}</h2>
            <p className="text-lg text-gray-600">{user?.email}</p>
            <p className="text-sm font-medium text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full inline-block mt-2">
              Administrator
            </p>
          </div>
        </CardContent>
      </Card>

      {/* --- Section 2: Update Forms --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* --- Form 1: Update Profile Picture --- */}
        <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 border-0 bg-linear-to-br from-cyan-50 via-sky-50 to-blue-50 hover:from-cyan-100 hover:to-blue-100">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-3 rounded-xl bg-linear-to-br from-cyan-100 to-sky-100 group-hover:from-cyan-200 group-hover:to-sky-200 shadow-sm transition-colors">
              <Upload className="h-8 w-8 text-cyan-600 group-hover:text-cyan-700 transition-colors" />
            </div>
            <div>
              <CardTitle className="text-cyan-900 group-hover:text-cyan-950 transition-colors">Update Picture</CardTitle>
              <CardDescription className="text-cyan-600 group-hover:text-cyan-700 transition-colors">Change your avatar</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={onPictureSubmit} className="w-full space-y-3">
              <Input
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                onChange={(e) => setProfilePicFile(e.target.files[0])}
                className="file:text-indigo-600 file:font-medium bg-white"
              />
              <Button 
                type="submit" 
                className="w-full"
                variant="outline"
                disabled={loading || !profilePicFile}
              >
                {loading && !form.formState.isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Upload Picture
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* --- Form 2: Update Profile Details --- */}
        <Card className="group hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 border-0 bg-linear-to-br from-violet-50 via-fuchsia-50 to-pink-50 hover:from-violet-100 hover:to-pink-100">
          <CardHeader className="flex flex-row items-center gap-4">
             <div className="p-3 rounded-xl bg-linear-to-br from-violet-100 to-fuchsia-100 group-hover:from-violet-200 group-hover:to-fuchsia-200 shadow-sm transition-colors">
              <Edit className="h-8 w-8 text-violet-600 group-hover:text-violet-700 transition-colors" />
            </div>
            <div>
              <CardTitle className="text-violet-900 group-hover:text-violet-950 transition-colors">Update Details</CardTitle>
              <CardDescription className="text-violet-600 group-hover:text-violet-700 transition-colors">Edit your information</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onDetailsSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" {...field} className="bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="your@email.com" {...field} className="bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="bg-indigo-600 hover:bg-indigo-700"
                  disabled={loading}
                >
                  {loading && form.formState.isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Save Changes
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminProfile;