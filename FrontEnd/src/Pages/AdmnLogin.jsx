import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Button } from '../components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../components/ui/form';
import { Input } from '../components/ui/input';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux'; // <-- 1. useSelector ko import karein
import { setLoading, setUser, setError } from '../redux/authSlice.js';
import { toast } from 'sonner'; // <-- Ise uncomment kar diya
import { Loader2 } from 'lucide-react'; // <-- 2. Spinner icon import karein

const AdminLoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // 3. Redux store se loading state ko padhein
  const { loading } = useSelector((state) => state.auth);

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    console.log('Admin Login data submitted:', data);

    dispatch(setLoading(true));
    try {
      const response = await axios.post(
        'http://localhost:8080/api/v1/login', // Sahi URL
        {
          email: data.email,
          password: data.password,
        },
        { withCredentials: true }
      );
      if (response.data.success && response.data.data.role === 'admin') {
        dispatch(setUser(response.data.data));
        toast.success('Admin login successful!');
        dispatch(setLoading(false))//after successfully loading of 
        navigate('/admin/dashboard');
      } else {
        // Agar user hai, toh error do
        throw new Error('Not authorized as an admin');
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      dispatch(setError(message));
      toast.error(message);
    }
  };

  return (
    <div className="flex justify-center items-center py-8 sm:py-12 px-4">
      <Card className="w-full max-w-md shadow-lg border-2 border-indigo-600">
        <CardHeader className="text-center bg-indigo-50 rounded-t-lg p-6">
          <CardTitle className="text-2xl sm:text-3xl font-bold text-indigo-700">
            Admin Portal
          </CardTitle>
          <CardDescription className="text-sm sm:text-md text-gray-600">
            Secure login for administrators only.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              {/* ... (Email aur Password fields waise hi rahenge) ... */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="admin@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* --- 4. Button ko Update Karein --- */}
              <Button 
                type="submit" 
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                disabled={loading} // <-- Button ko loading par disable karein
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  'Login as Admin'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLoginPage;