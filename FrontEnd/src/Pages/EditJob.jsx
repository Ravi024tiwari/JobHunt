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
} from '../components/ui/form.jsx';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom'; // <-- useParams
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { jobSetLoading, jobSetError, updateJob } from '../redux/jobSlice.js'; // <-- updateJob import
import { useFetchCompanies } from '../Hooks/useFetchCompanies.js';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Briefcase } from 'lucide-react';

const EditJob = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id: jobId } = useParams(); // <-- URL se Job ID lein
  const { loading } = useSelector((state) => state.job);
  
  // Companies ko fetch karein (Dropdown ke liye)
  const { companies, loading: companiesLoading } = useFetchCompanies();
  
  // Page ki local loading state (sirf data fetch karne ke liye)
  const [pageLoading, setPageLoading] = useState(true);

  const form = useForm({
    defaultValues: {
      title: '',
      description: '',
      company: '',
      location: '',
      salary: '',
      jobPosition: '',
      jobType: '',
      workMode: '',
    },
  });

  // --- 1. Job Data Fetch Karein aur Form ko Pre-fill Karein ---
  useEffect(() => {
    const fetchJobData = async () => {
      setPageLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:8080/api/v1/singlejob/${jobId}`,
          { withCredentials: true }
        );
        if (response.data.success) {
          const job = response.data.data;
          // Form ko fetched data se pre-fill karein
          form.reset({
            title: job.title,
            description: job.description,
            company: job.company._id, // Sirf ID set karein
            location: job.location,
            salary: job.salary,
            jobPosition: job.jobPosition,
            jobType: job.jobType,
            workMode: job.workMode,
          });
        }
      } catch (error) {
        toast.error('Failed to fetch job details');
        navigate('/admin/manage-jobs');
      } finally {
        setPageLoading(false);
      }
    };
    fetchJobData();
  }, [jobId, form.reset, navigate]);


  // --- 2. Job Update Logic ---
  const onUpdateJob = async (data) => {
    dispatch(jobSetLoading(true));
    try {
      const response = await axios.put(
        `http://localhost:8080/api/v1/updateJob/${jobId}`, // <-- PUT request
        data, // Form data (JSON)
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success('Job updated successfully!');
        dispatch(updateJob(response.data.data)); // Redux state update karein
        navigate('/admin/manage-jobs'); // Wapas manage page par bhej dein
      } else {
        dispatch(jobSetError(response.data.message || 'Failed to update job'));
        toast.error(response.data.message || 'Failed to update job');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update job';
      dispatch(jobSetError(message));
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
            <Link to="/admin/manage-jobs">
              <ArrowLeft className="h-5 w-5 text-indigo-600" />
            </Link>
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Edit Job
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Update the details for: {form.getValues('title')}
            </p>
          </div>
        </div>

        {/* --- Section 2: Form --- */}
        <Card className="border-slate-200/50 shadow-xl bg-white/90 backdrop-blur-sm overflow-hidden">
          <CardHeader className="bg-linear-to-r from-slate-50 to-blue-50/50 border-b border-slate-200/50 pb-4">
            <CardTitle className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-indigo-600" />
              Job Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 sm:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onUpdateJob)} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* --- Title --- */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., React Developer" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* --- Company (Dropdown) --- */}
                  <FormField
                    control={form.control}
                    name="company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company</FormLabel>
                        {/* 'key={field.value}' zaroori hai taaki 'defaultValue' update ho */}
                        <Select onValueChange={field.onChange} value={field.value} key={field.value}>
                          <FormControl>
                            <SelectTrigger disabled={companiesLoading}>
                              <SelectValue placeholder={companiesLoading ? "Loading companies..." : "Select a company"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {companies.map((company) => (
                              <SelectItem key={company._id} value={company._id}>
                                {company.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* ... (Baaki saare form fields 'CreateJob' jaise hi) ... */}
                  <FormField control={form.control} name="jobPosition" render={({ field }) => ( <FormItem> <FormLabel>Job Position</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="location" render={({ field }) => ( <FormItem> <FormLabel>Location</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="salary" render={({ field }) => ( <FormItem> <FormLabel>Salary (per month)</FormLabel> <FormControl><Input type="number" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  
                  {/* --- Job Type (Dropdown) --- */}
                  <FormField
                    control={form.control}
                    name="jobType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} key={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select job type" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="full-time">Full-time</SelectItem>
                            <SelectItem value="part-time">Part-time</SelectItem>
                            <SelectItem value="contract">Contract</SelectItem>
                            <SelectItem value="internship">Internship</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* --- Work Mode (Dropdown) --- */}
                  <FormField
                    control={form.control}
                    name="workMode"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Work Mode</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} key={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select work mode" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="On-site">On-site</SelectItem>
                            <SelectItem value="Remote">Remote</SelectItem>
                            <SelectItem value="Hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* --- Description --- */}
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Job Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Job responsibilities, requirements, etc." 
                            {...field} 
                            className="min-h-[150px]"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-end pt-4">
                  <Button 
                    type="submit" 
                    className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-200 font-medium px-6 py-3"
                    disabled={loading || companiesLoading}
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

export default EditJob;