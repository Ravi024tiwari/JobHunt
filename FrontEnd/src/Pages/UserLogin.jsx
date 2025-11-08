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
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux'; // <-- 1. useSelector ko import karein
import { setLoading, setUser, setError } from '../redux/authSlice.js';
import { toast } from 'sonner'; // <-- Ise uncomment kar diya
import { Loader2 } from 'lucide-react';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // 2. Redux store se loading state ko padhein
  const { loading } = useSelector((state) => state.auth);

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    console.log('Login data submitted:', data);

    dispatch(setLoading());
    try {
      const response = await axios.post(
        'http://localhost:8080/api/v1/login', // <-- Aapka URL
        {
          email: data.email,
          password: data.password,
        },
        { withCredentials: true }
      );
      if (response.data.success) {
        dispatch(setUser(response.data.data));
        toast.success('Logged in successfully!');
        if (response.data.data.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          // Aapka comment: "here agar vo yha se login kre to"
          // Hum ise user dashboard ya homepage par bhej sakte hain.
          navigate('/'); // Homepage par bhej dete hain
        }
      } else {
        // Agar backend success: false bhejta hai
        dispatch(setError(response.data.message || 'Login failed'));
        toast.error(response.data.message || 'Login failed');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      dispatch(setError(message));
      toast.error(message);
    }
  };

  return (
    <div className="flex justify-center items-center py-8 sm:py-12 px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          {/* ... (UI waisa hi rahega) ... */}
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              {/* ... (Email aur Password fields waise hi rahenge) ... */}
               <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="user@example.com"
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
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* --- 3. Button ko Update Karein --- */}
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
                  'Login'
                )}
              </Button>
            </form>
          </Form>

          {/* ... (Link to Register waisa hi rahega) ... */}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;