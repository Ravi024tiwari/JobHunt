import React, { useState, useEffect, useCallback } from 'react';
// Aapke import paths
import JobCard from '../components/JobCard.jsx'; 
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Separator } from '../components/ui/separator';
import { Search, Loader2, Briefcase } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const HomePage = () => {
  // --- 1. State Management ---
  // Data ke liye local state
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination ke liye state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  // Filters ke liye local state
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('');

  // --- 2. API Fetch Logic ---
  const fetchJobs = useCallback(async (isNewSearch = false) => {
    setLoading(true);
    setError(null);
    
    // Nayi search/filter par page 1 par reset karein
    const currentPage = isNewSearch ? 1 : page;

    try {
      // Query parameters banayein
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (locationFilter) params.append('location', locationFilter);
      if (jobTypeFilter) params.append('jobType', jobTypeFilter);
      if (workModeFilter) params.append('workMode', workModeFilter);
      params.append('page', currentPage);
      params.append('limit', 6); // Ek baar mein 6 job card load karein

      const response = await axios.get(
        `http://localhost:8080/api/v1/getallJobs?${params.toString()}`,
        { withCredentials: true }
      );

      if (response.data.success) {
        if (isNewSearch) {
          setJobs(response.data.data); // Nayi search hai, toh array replace karein
        } else {
          // "Load More" hai, toh array mein add karein
          setJobs((prevJobs) => [...prevJobs, ...response.data.data]);
        }
        setTotalPages(response.data.pagination.totalPages);
        setTotalJobs(response.data.pagination.totalJobs);
        setPage(currentPage);
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch jobs';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, locationFilter, jobTypeFilter, workModeFilter, page]); // 'page' ko dependency rakhein

  // --- 3. Initial Load (Pehli baar page load hone par) ---
  useEffect(() => {
    // Component mount hone par pehli baar search karein (page 1)
    fetchJobs(true); 
  }, []); // Empty array `[]` ka matlab hai: 'Sirf ek baar chalao'

  // --- 4. Filter/Search Handlers ---
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1); // Search karne par page 1 par reset karein
    fetchJobs(true); // Nayi search, page 1 se shuru karein
  };
  
  const handleLoadMore = () => {
    if (page < totalPages) {
      // Agle page ka data fetch karein
      setPage((prevPage) => prevPage + 1);
    }
  };

  // Jab bhi 'page' state change ho (aur 1 se zyada ho), naya data fetch karein
  useEffect(() => {
    if (page > 1) {
      fetchJobs(false); // 'false' taaki data append ho, replace na ho
    }
  }, [page]); // Yeh effect sirf 'page' change hone par chalega


  return (
    <div className="space-y-8">
      {/* --- Section 1: Hero / Search Bar --- */}
      <section className="text-center py-12 bg-gray-50/70 rounded-lg shadow-sm">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
          Find Your Next <span className="text-indigo-600">Dream Job</span>
        </h1>
        <p className="text-md sm:text-lg text-gray-600 mt-2">
          Search from thousands of job listings from top companies.
        </p>
        
        {/* --- Search Form (Ab functional hai) --- */}
        <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-2 w-full max-w-2xl mx-auto">
          <div className="relative grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Job title, keywords, or company..."
              className="pl-10 h-12 text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button 
            type="submit" 
            size="lg" 
            className="h-12 bg-indigo-600 hover:bg-indigo-700"
            disabled={loading}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Search Jobs'}
          </Button>
        </form>
      </section>

      {/* --- Section 2: Filters & Job List --- */}
      <section className="flex flex-col md:flex-row gap-8">
        {/* --- Filters (Sidebar) (Ab functional hai) --- */}
        <aside className="w-full md:w-1/4 lg:w-1/5 space-y-6">
          <h2 className="text-xl font-semibold">Filters</h2>
          <Separator />
          
          <div>
            <h3 className="font-medium mb-2">Location</h3>
            <Input 
              placeholder="e.g., Bilaspur, Remote"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />
          </div>
          
          <div>
            <h3 className="font-medium mb-2">Job Type</h3>
            <Select onValueChange={(value) => setJobTypeFilter(value === 'all' ? '' : value)}>
              <SelectTrigger>
                <SelectValue placeholder="All Job Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Job Types</SelectItem>
                <SelectItem value="full-time">Full-time</SelectItem>
                <SelectItem value="part-time">Part-time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="internship">Internship</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <h3 className="font-medium mb-2">Work Mode</h3>
            <Select onValueChange={(value) => setWorkModeFilter(value === 'all' ? '' : value)}>
              <SelectTrigger>
                <SelectValue placeholder="All Work Modes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Work Modes</SelectItem>
                <SelectItem value="On-site">On-site</SelectItem>
                <SelectItem value="Remote">Remote</SelectItem>
                <SelectItem value="Hybrid">Hybrid</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Button 
            className="w-full bg-indigo-600 hover:bg-indigo-700"
            onClick={() => { setPage(1); fetchJobs(true); }} // 'true' taaki page 1 se search ho
            disabled={loading}
          >
            Apply Filters
          </Button>
        </aside>

        {/* --- Job List --- */}
        <main className="w-full md:w-3/4 lg:w-4/5">
          <h2 className="text-2xl font-semibold mb-6">
            Showing {totalJobs} Results
          </h2>
          
          {loading && page === 1 ? (
            // Initial Loading State
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
            </div>
          ) : error ? (
            // Error State
             <div className="text-center text-red-500">
               <p>Error: {error}</p>
             </div>
          ) : jobs.length === 0 ? (
            // Empty State
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <Briefcase className="h-16 w-16 text-gray-400" />
              <h3 className="text-xl font-semibold mt-4">No Jobs Found</h3>
              <p className="text-center">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            // Data State
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <JobCard 
                  key={job._id} 
                  job={job}
                  // Homepage par 'onJobDeleted' prop pass nahi kar rahe hain
                />
              ))}
            </div>
          )}
          
          {/* --- Pagination (Load More) --- */}
          <div className="flex justify-center mt-8">
            {page < totalPages && (
              <Button 
                variant="outline"
                onClick={handleLoadMore}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  'Load More'
                )}
              </Button>
            )}
          </div>
        </main>
      </section>
    </div>
  );
};

export default HomePage;