import React, { useState, useEffect, useCallback } from 'react';
// Aapke import paths
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setLoading, setError } from '../redux/authSlice.js'; 
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Users, FileText, Download } from 'lucide-react';

// Helper function
const getFallbackLetter = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

// Status ke hisaab se color
const getStatusBadge = (status) => {
  switch (status) {
    case 'Selected':
      return 'bg-green-100 text-green-700 border-green-200';
    case 'Rejected':
      return 'bg-red-100 text-red-700 border-red-200';
    case 'Viewed':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    default: // Applied
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';
  }
};

const JobApplicants = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [applications, setApplications] = useState([]);
  const [jobTitle, setJobTitle] = useState('');
  const [pageLoading, setPageLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null); 

  // --- 1. Applicants Fetch Karein (Updated) ---
  const fetchApplicants = useCallback(async () => {
    setPageLoading(true);
    try {
      // Sirf ek API call
      const response = await axios.get(
        `http://localhost:8080/api/v1/job/${jobId}`,//Here we get the all applicants of that particular jobs
        { withCredentials: true }
      );
      if (response.data.success) {
        setApplications(response.data.data);
        setJobTitle(response.data.jobTitle); // <-- Backend se naya jobTitle lein
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch applicants';
      toast.error(message);
      navigate('/admin/manage-jobs');
    } finally {
      setPageLoading(false);
    }
  }, [jobId, navigate]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  // --- 2. Status Update Logic (Same as before) ---
  const handleStatusUpdate = async (applicationId, newStatus) => {
    setUpdatingId(applicationId);
    dispatch(setLoading(true)); // Global auth loader
    
    try {
      const response = await axios.put(
        `http://localhost:8080/api/v1/updatestatus/${applicationId}`,//Here we update the status of applications as well
        { status: newStatus },
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success('Status updated successfully!');
        // Local state update karein
        setApplications((prevApps) =>
          prevApps.map((app) =>
            app._id === applicationId ? { ...app, status: newStatus } : app
          )
        );
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update status';
      toast.error(message);
    } finally {
      setUpdatingId(null);
      dispatch(setLoading(false));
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
            <Link to="/admin/manage-jobs">
              <ArrowLeft className="h-5 w-5 text-indigo-600" />
            </Link>
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Job Applicants
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              {pageLoading ? 'Loading...' : `Viewing ${applications.length} applications for "${jobTitle}"`}
            </p>
          </div>
        </div>

        {/* --- Section 2: Applicants Table --- */}
        <Card className="border-slate-200/50 shadow-xl bg-white/90 backdrop-blur-sm overflow-hidden">
          <CardHeader className="bg-linear-to-r from-slate-50 to-blue-50/50 border-b border-slate-200/50 pb-4">
            <CardTitle className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-600" />
              Applicant List
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80 border-b border-slate-200 hover:bg-slate-50/80">
                    <TableHead className="pl-6 py-4 font-semibold text-slate-700">Applicant</TableHead>
                    <TableHead className="py-4 font-semibold text-slate-700">Email</TableHead>
                    <TableHead className="py-4 font-semibold text-slate-700">Resume</TableHead>
                    <TableHead className="py-4 font-semibold text-slate-700">Status</TableHead>
                    <TableHead className="text-right pr-6 py-4 font-semibold text-slate-700">Change Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageLoading ? (
                    <TableRow>
                      <TableCell colSpan="5" className="h-64">
                        <div className="flex justify-center items-center">
                          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : applications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan="5" className="h-64">
                        <div className="flex flex-col items-center justify-center gap-3 text-slate-500">
                          <FileText className="h-12 w-12 text-slate-400" />
                          <h3 className="text-lg font-semibold text-slate-700">No Applications Found</h3>
                          <p className="text-sm text-slate-500">No one has applied for this job yet.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    applications.map((app) => (
                      <TableRow key={app._id} className="border-b border-slate-100 hover:bg-gray-50/50">
                        {/* Applicant */}
                        <TableCell className="pl-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 ring-2 ring-slate-200 ring-offset-2">
                              <AvatarImage src={app.applicantId.profilePictureUrl} alt={app.applicantId.name} />
                              <AvatarFallback>{getFallbackLetter(app.applicantId.name)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-slate-900">{app.applicantId.name}</span>
                          </div>
                        </TableCell>
                        
                        {/* Email */}
                        <TableCell className="py-4 text-slate-600">{app.applicantId.email}</TableCell>
                        
                        {/* Resume */}
                        <TableCell className="py-4">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            asChild 
                            className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300"
                          >
                            <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer">
                              <Download className="mr-2 h-4 w-4" />
                              View Resume
                            </a>
                          </Button>
                        </TableCell>
                        
                        {/* Status */}
                        <TableCell className="py-4">
                          <Badge 
                            variant="secondary" 
                            className={`font-medium capitalize ${getStatusBadge(app.status)}`}
                          >
                            {app.status}
                          </Badge>
                        </TableCell>
                        
                        {/* Action: Update Status */}
                        <TableCell className="text-right pr-6 py-4">
                          {updatingId === app._id ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <Select 
                              defaultValue={app.status}
                              onValueChange={(newStatus) => handleStatusUpdate(app._id, newStatus)}
                            >
                              <SelectTrigger className="w-[130px]">
                                <SelectValue placeholder="Change..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Viewed">Viewed</SelectItem>
                                <SelectItem value="Selected">Selected</SelectItem>
                                <SelectItem value="Rejected">Rejected</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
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

export default JobApplicants;