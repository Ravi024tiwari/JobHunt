import React, { useState, useEffect } from 'react';
// Aapke import paths
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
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
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom'; // <-- useParams add karein
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
// 'companySlice' se actions import karein
import {
  companySetLoading,
  companySetError,
  updateCompany, // <-- Naya action
} from '../redux/companySlice.js';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Building, Image as ImageIcon } from 'lucide-react';

// Helper function
const getFallbackLetter = (name) => {
  if (!name) return 'C';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const EditCompany = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id: companyId } = useParams(); // <-- URL se company ID lein
  const { loading } = useSelector((state) => state.company);
  
  // Local loading state (sirf data fetch karne ke liye)
  const [pageLoading, setPageLoading] = useState(true);

  const [companyLogoFile, setCompanyLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  const form = useForm({
    defaultValues: {
      name: '',
      description: '',
      industry: '',
      location: '',
      website: '',
      companySize: '',
    },
  });

  // --- 1. Company Data Fetch Karein ---
  useEffect(() => {
    const fetchCompanyData = async () => {
      setPageLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:8080/api/v1/singleCompany/${companyId}`,
          { withCredentials: true }
        );
        if (response.data.success) {
          const company = response.data.data;
          // Form ko fetched data se pre-fill karein
          form.reset({
            name: company.name,
            description: company.description,
            industry: company.industry,
            location: company.location,
            website: company.website,
            companySize: company.companySize,
          });
          // Logo preview ke liye purana URL set karein
          setLogoPreview(company.companyLogoUrl);
        }
      } catch (error) {
        toast.error('Failed to fetch company details');
        navigate('/admin/manage-companies');
      } finally {
        setPageLoading(false);
      }
    };
    fetchCompanyData();
  }, [companyId, form.reset, navigate]);


  // File select hone par preview dikhayein
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCompanyLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // --- 2. Company Update Logic ---
  const onUpdateCompany = async (data) => {
    dispatch(companySetLoading(true));
    
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('industry', data.industry);
    formData.append('location', data.location);
    formData.append('website', data.website);
    formData.append('companySize', data.companySize);
    
    // Agar nayi file select ki hai, tabhi append karein
    if (companyLogoFile) {
      formData.append('companyLogo', companyLogoFile);
    }

    try {
      const response = await axios.put(
        `http://localhost:8080/api/v1/updateCompany/${companyId}`, // <-- PUT request
        formData,
        {
          withCredentials: true,
          // Headers hatayein taaki browser handle kare
        }
      );

      if (response.data.success) {
        toast.success('Company updated successfully!');
        // --- REDUX UPDATE ---
        dispatch(updateCompany(response.data.data)); // Redux state mein update karein
        navigate('/admin/manage-companies'); // Wapas table page par bhej dein
      } else {
        dispatch(companySetError(response.data.message || 'Failed to update'));
        toast.error(response.data.message || 'Failed to update');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update company';
      dispatch(companySetError(message));
      toast.error(message);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* --- Section 1: Header --- */}
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 bg-white/80 backdrop-blur-sm border-slate-200/50 shadow-sm hover:bg-white"
            asChild
          >
            <Link to="/admin/manage-companies">
              <ArrowLeft className="h-5 w-5 text-indigo-600" />
            </Link>
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Edit Company
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Update the details for: {form.getValues('name')}
            </p>
          </div>
        </div>

        {/* --- Section 2: Form --- */}
        <Card className="border-slate-200/50 shadow-xl bg-white/90 backdrop-blur-sm overflow-hidden">
          <CardHeader className="bg-linear-to-r from-slate-50 to-blue-50/50 border-b border-slate-200/50 pb-4">
            <CardTitle className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <Building className="h-5 w-5 text-indigo-600" />
              Company Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 sm:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onUpdateCompany)} className="space-y-6">
                
                {/* --- Logo Upload + Preview --- */}
                <FormItem>
                  <FormLabel className="text-base font-semibold">Company Logo</FormLabel>
                  <div className="flex items-center gap-6 pt-2">
                    <Avatar className="h-24 w-24 ring-2 ring-slate-200 ring-offset-2">
                      <AvatarImage src={logoPreview} className="object-contain" />
                      <AvatarFallback className="bg-linear-to-br from-indigo-100 to-blue-100">
                        <ImageIcon className="h-10 w-10 text-indigo-300" />
                      </AvatarFallback>
                    </Avatar>
                    <FormControl>
                      <Input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg"
                        onChange={handleLogoChange}
                        className="file:text-indigo-600 file:font-medium max-w-xs"
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                  {/* ... (Saare FormFields: name, industry, location, etc. 'CreateCompany' jaise hi) ... */}
                  <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Company Name</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="industry" render={({ field }) => ( <FormItem> <FormLabel>Industry</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="location" render={({ field }) => ( <FormItem> <FormLabel>Location</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="companySize" render={({ field }) => ( <FormItem> <FormLabel>Company Size</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="website" render={({ field }) => ( <FormItem className="md:col-span-2"> <FormLabel>Website URL</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="description" render={({ field }) => ( <FormItem className="md:col-span-2"> <FormLabel>Company Description</FormLabel> <FormControl><Textarea {...field} className="min-h-[100px]" /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
                
                <div className="flex justify-end pt-4">
                  <Button 
                    type="submit" 
                    className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-200 font-medium px-6 py-3"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Save Changes
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditCompany;