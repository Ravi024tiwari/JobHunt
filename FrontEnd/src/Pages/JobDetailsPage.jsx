import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  Loader2, 
  Building, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Clock, 
  FileText, 
  ArrowLeft, 
  CheckCircle 
} from 'lucide-react'; // CheckCircle icon add kiya
import { useSelector, useDispatch } from 'react-redux';
import { addApplication } from '../redux/applicationSlice.js';

// Aapke import paths (check karein)
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/alert-dialog';

// Helper function: Company name ke pehle do letters ka fallback avatar
const getFallbackLetter = (name) => {
  if (!name) return 'C';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const JobDetailsPage = () => {
  const { id: jobId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux se user data aur applications ki list lein
  const { user } = useSelector((state) => state.auth);
  const { applications } = useSelector((state) => state.applications);
  const isUser = user?.role === 'user'; // Check karein ki logged-in user, 'user' role ka hai ya nahi

  // Page ki local state
  const [job, setJob] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [applyLoading, setApplyLoading] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [hasApplied, setHasApplied] = useState(false); // Check karein ki user ne is job ke liye apply kiya hai ya nahi

  // --- useEffect: Check karein ki user ne is job ke liye pehle apply kiya hai ya nahi ---
  useEffect(() => {
    if (isUser && applications.length > 0 && job) {
      // applications array mein check karein ki koi bhi application is jobId se match karti hai
      const alreadyApplied = applications.some(
        // Backend se aane wale jobId ka type string ya object ho sakta hai, isliye dono check karein
        (app) => app.jobId === jobId || app.jobId?._id === jobId
      );
      setHasApplied(alreadyApplied);
    }
    // Agar user logged out ho jaye, toh hasApplied ko reset kar dein
    if (!isUser) {
        setHasApplied(false);
    }
  }, [applications, job, isUser, jobId]); // Jab bhi yeh dependencies change hon, effect run karein

  // --- useEffect: Job Details Fetch Karein ---
  useEffect(() => {
    const fetchJobDetails = async () => {
      setPageLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:8080/api/v1/singlejob/${jobId}`, // Backend endpoint sahi hai
          { withCredentials: true }
        );
        if (response.data.success) {
          setJob(response.data.data);
        }
      } catch (error) {
        toast.error('Failed to fetch job details');
        navigate('/'); // Error hone par homepage bhej dein
      } finally {
        setPageLoading(false);
      }
    };
    fetchJobDetails();
  }, [jobId, navigate]); // Jab jobId ya navigate change ho, effect run karein

  // --- handleApplySubmit: "Apply Now" Button ka logic ---
  const handleApplySubmit = async () => {
    if (!resumeFile) {
      toast.error('Please upload your resume (PDF) to apply.');
      return;
    }

    setApplyLoading(true);
    const formData = new FormData();
    formData.append('resume', resumeFile); // Backend 'resume' field expect kar raha hai

    try {
      const response = await axios.post(
        `http://localhost:8080/api/v1/applyJob/${jobId}`,
        formData,
        { 
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data', // FormData ke liye zaroori
          },
        }
      );

      if (response.data.success) {
        toast.success('Application submitted successfully!');
        
        // Redux state mein nayi application ko add karein taaki UI turant update ho
        dispatch(addApplication(response.data.data)); 
        
        setIsApplyDialogOpen(false); // Dialog band karein
        setResumeFile(null); // Resume file state clear karein
        // 'hasApplied' state upar wale useEffect ke kaaran automatically update ho jayegi
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to apply';
      toast.error(message);
    } finally {
      setApplyLoading(false);
    }
  };

  // --- Loading State UI ---
  if (pageLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-[calc(100vh-200px)] bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Loader2 className="h-16 w-16 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-600 font-medium">Loading job details...</p>
      </div>
    );
  }

  // --- Job Not Found State UI ---
  if (!job) {
    return (
      <div className="text-center min-h-screen flex flex-col justify-center items-center bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
          <h1 className="text-3xl font-bold text-slate-800 mb-4">Job not found.</h1>
          <Link to="/">
            <Button className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Homepage
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // --- Main Job Details Page UI ---
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 py-6 sm:py-8 lg:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Back Button */}
        <div>
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>

        {/* --- Section 1: Job Header Card --- */}
        <Card className="border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_24px_rgba(99,102,241,0.12)] transition-all duration-300 bg-white overflow-hidden">
          <div className="bg-linear-to-r from-indigo-600 via-blue-600 to-purple-600 h-32 sm:h-40"></div> {/* Stylish header background */}
          <CardContent className="p-6 sm:p-8 -mt-16 sm:-mt-20"> {/* Negative margin to overlap content */}
            <div className="flex flex-col sm:flex-row justify-between gap-6">
              {/* Left Side: Logo and Title */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 flex-1">
                <Avatar className="h-24 w-24 sm:h-28 sm:w-28 ring-4 ring-white shadow-xl shrink-0 bg-white">
                  <AvatarImage src={job.company.companyLogoUrl} alt={job.company.name} className="object-contain p-2" />
                  <AvatarFallback className="text-3xl bg-linear-to-br from-indigo-500 to-blue-600 text-white font-bold">
                    {getFallbackLetter(job.company.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2 flex-1 min-w-0">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight">{job.title}</h1>
                  <Link 
                    to={`/company/${job.company._id}`} 
                    className="text-lg font-semibold text-indigo-600 hover:text-indigo-700 hover:underline inline-flex items-center gap-1 transition-colors"
                  >
                    <Building className="h-4 w-4" />
                    {job.company.name}
                  </Link>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                    <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-full">
                      <MapPin className="h-4 w-4 text-indigo-500" />
                      <span className="font-medium">{job.location}</span>
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200 font-medium capitalize">
                      {job.jobType}
                    </Badge>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200 font-medium capitalize">
                      {job.workMode}
                    </Badge>
                  </div>
                </div>
              </div>
              
              {/* Right Side: Apply Button (Conditional rendering based on hasApplied) */}
              <div className="w-full sm:w-auto shrink-0">
                {isUser && (
                  hasApplied ? (
                    // Agar user ne pehle hi apply kar diya hai
                    <Button 
                      className="w-full sm:w-auto bg-green-600 hover:bg-green-600 text-white px-8 py-6 text-lg font-semibold shadow-lg shadow-green-500/30"
                      disabled
                    >
                      <CheckCircle className="mr-2 h-5 w-5" />
                      Already Applied
                    </Button>
                  ) : (
                    // Agar user ne apply nahi kiya hai
                    <AlertDialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
                      <AlertDialogTrigger asChild>
                        <Button className="w-full sm:w-auto bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 px-8 py-6 text-lg font-semibold transition-all duration-200 hover:-translate-y-0.5">
                          Apply Now
                        </Button>
                      </AlertDialogTrigger>
                      {/* --- Apply Now Popup --- */}
                      <AlertDialogContent className="sm:max-w-md">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-xl">Apply for: {job.title}</AlertDialogTitle>
                          <AlertDialogDescription className="text-base">
                            Please upload your resume (PDF) to submit your application.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="py-4">
                          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 hover:border-indigo-400 transition-colors">
                            <Input
                              type="file"
                              accept="application/pdf"
                              onChange={(e) => setResumeFile(e.target.files[0])}
                              className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                            />
                            {resumeFile && (
                              <p className="mt-3 text-sm text-slate-600 flex items-center gap-2">
                                <FileText className="h-4 w-4 text-indigo-600" />
                                {resumeFile.name}
                              </p>
                            )}
                          </div>
                        </div>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="hover:bg-slate-100">Cancel</AlertDialogCancel>
                          <Button 
                            onClick={handleApplySubmit} 
                            disabled={applyLoading || !resumeFile} // Submit tabhi jab file selected ho
                            className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700"
                          >
                            {applyLoading ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : null}
                            Submit Application
                          </Button>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* --- Section 2: Main Content Grid (Description & Overview) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Job Description */}
          <div className="lg:col-span-2">
            <Card className="border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)] bg-white h-full">
              <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  Job Description
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 sm:p-8">
                <p className="text-slate-700 whitespace-pre-line leading-relaxed text-base">
                  {job.description}
                </p>
              </CardContent>
            </Card>
          </div>
          
          {/* Right Column: Job Overview */}
          <div className="lg:col-span-1">
            <Card className="border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)] bg-white sticky top-6"> {/* sticky top-6 for a nice scroll effect */}
              <CardHeader className="border-b border-slate-100 bg-linear-to-r from-slate-50 to-blue-50/50">
                <CardTitle className="text-xl font-bold text-slate-800">Job Overview</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-5">
                
                {/* Salary */}
                <div className="flex items-start gap-4 p-4 bg-linear-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200/50 hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-green-100 rounded-lg">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Salary</p>
                    <p className="text-lg font-bold text-slate-900">₹{job.salary.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-slate-500">per month</p>
                  </div>
                </div>

                {/* Job Type */}
                <div className="flex items-start gap-4 p-4 bg-linear-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200/50 hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-blue-100 rounded-lg">
                    <Briefcase className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Job Type</p>
                    <p className="text-lg font-bold text-slate-900 capitalize">{job.jobType}</p>
                  </div>
                </div>

                {/* Work Mode */}
                <div className="flex items-start gap-4 p-4 bg-linear-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200/50 hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-purple-100 rounded-lg">
                    <Building className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Work Mode</p>
                    <p className="text-lg font-bold text-slate-900 capitalize">{job.workMode}</p>
                  </div>
                </div>

                {/* Posted By */}
                <div className="flex items-start gap-4 p-4 bg-linear-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200/50 hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-amber-100 rounded-lg">
                    <Clock className="h-5 w-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Posted By</p>
                    <p className="text-lg font-bold text-slate-900">{job.postedBy.name}</p>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsPage;