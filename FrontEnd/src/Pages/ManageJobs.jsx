import React from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { jobSetLoading, jobSetError } from '../redux/jobSlice.js'; // Aapka path
import { toast } from 'sonner';
import { Loader2, Briefcase, PlusCircle, ArrowLeft } from 'lucide-react';

// Naya hook aur JobCard import karein
import { useFetchMyJobs } from '../Hooks/useFetchMyJobs.js'; // Aapka path
import JobCard from '../components/JobCard.jsx'; // Aapka path
import { Button } from '../components/ui/button.jsx';
import { jobSlice } from '../redux/jobSlice.js'; // Delete ke baad update ke liye

const ManageJobs = () => {
  const dispatch = useDispatch();
  
  // Hook se data lein
  const { myJobs, loading, error, refetch } = useFetchMyJobs(); //here we get all the jobs which is created by that logged in Admin 
  const { loading: authLoading } = useSelector((state) => state.auth); // Auth loading

  // --- Delete Job Logic ---
  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    dispatch(jobSetLoading(true));
    try {
      const response = await axios.delete(
        `http://localhost:8080/api/v1/deleteJob/${jobId}`,
        { withCredentials: true }
      );
      if (response.data.success) {
        toast.success('Job deleted successfully!');
        refetch(); // List ko refresh karein
      } else {
        toast.error(response.data.message || 'Failed to delete job');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete job';
      dispatch(jobSetError(message));
      toast.error(message);
    } finally {
      dispatch(jobSetLoading(false));
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* --- Section 1: Header --- */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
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
                Manage My Jobs
              </h1>
              <p className="text-sm sm:text-base text-slate-600">
                View, edit, or delete your posted jobs.
              </p>
            </div>
          </div>
          
          <Link to="/admin/create-job" className="w-full sm:w-auto">
            <Button className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-lg shadow-indigo-500/30 w-full sm:w-auto font-medium">
              <PlusCircle className="mr-2 h-5 w-5" />
              Post a New Job
            </Button>
          </Link>
        </div>

        {/* --- Section 2: Job List --- */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
          </div>
        ) : error ? (
          <div className="text-center text-red-500">
            <p>Error: {error}</p>
          </div>
        ) : myJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500 bg-white/80 rounded-lg shadow-sm border border-slate-200/50">
            <Briefcase className="h-16 w-16 text-gray-400" />
            <h3 className="text-xl font-semibold mt-4">No Jobs Posted</h3>
            <p className="text-center">You haven't posted any jobs yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myJobs.map((job) => (
              <JobCard 
                key={job._id} 
                job={job} 
                onJobDeleted={handleDeleteJob} // <-- Delete function ko prop ki tarah pass karein
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageJobs;