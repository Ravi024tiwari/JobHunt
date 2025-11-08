import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './ui/card'; // Aapka path
import { Button } from './ui/button';
import { Link } from 'react-router-dom';
// --- Users icon import karein ---
import { MapPin, Briefcase, Building, Clock, Edit, Trash2, Users } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Badge } from './ui/badge.jsx';
import { toast } from 'sonner';
import { Avatar,AvatarFallback,AvatarImage } from './ui/avatar';

// Simple time ago function
const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + 'y ago';
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + 'mo ago';
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + 'd ago';
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + 'h ago';
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + 'm ago';
  return Math.floor(seconds) + 's ago';
};

const JobCard = ({ job, onJobDeleted }) => {
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';

  // Delete handler
  const handleDelete = () => {
    if (onJobDeleted) {
      onJobDeleted(job._id);
    } else {
      toast.error('Delete function not available here.');
    }
  };

  if (!job) {
    return null; // Agar job data nahi hai toh kuch na dikhayein
  }

  return (
    <Card className="group flex flex-col h-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_24px_rgba(99,102,241,0.15)] transition-all duration-300 ease-in-out bg-white border border-slate-200 hover:border-indigo-400/60 rounded-xl overflow-hidden hover:-translate-y-1">
      <CardHeader className="flex flex-row items-start gap-3 p-4 pb-2">
        <Avatar className="h-12 w-12 ring-2 ring-slate-200 group-hover:ring-indigo-300 transition-all duration-300 shrink-0">
          <AvatarImage 
            src={job.company?.companyLogoUrl} 
            alt={job.company?.name} 
            className="object-contain" 
          />
          <AvatarFallback className="bg-linear-to-br from-indigo-500 to-blue-600 text-white font-semibold">
            {job.company?.name?.[0] || 'C'}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <CardTitle className="text-base sm:text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors duration-200 line-clamp-1 mb-0.5">
            <Link to={`/job/${job._id}`}>
              {job.title}
            </Link>
          </CardTitle>
          <CardDescription className="text-sm font-medium text-slate-700 truncate">
            {job.company?.name}
          </CardDescription>
        </div>
      </CardHeader>
      
      <CardContent className="grow space-y-2 px-4 py-3">
        <div className="flex items-center text-sm font-medium text-slate-700">
          <MapPin className="mr-2 h-4 w-4 text-indigo-500 shrink-0" />
          <span className="truncate">{job.location}</span>
        </div>
        <div className="flex items-center text-sm font-medium text-slate-700">
          <Briefcase className="mr-2 h-4 w-4 text-blue-500 shrink-0" />
          <span className="capitalize">{job.jobType}</span>
        </div>
        <div className="flex items-center text-sm font-medium text-slate-700">
          <Building className="mr-2 h-4 w-4 text-purple-500 shrink-0" />
          <span className="capitalize">{job.workMode}</span>
        </div>
      </CardContent>
      
      <CardFooter className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-3 pt-3 px-4 pb-4 border-t border-slate-100">
        <span className="text-xs font-medium text-slate-600 flex items-center">
          <Clock className="mr-1 h-3 w-3" />
          {timeAgo(job.createdAt)}
        </span>
        
        {/* --- Role-Based Buttons --- */}
        <div className="flex gap-2 w-full sm:w-auto">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 sm:flex-initial hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 transition-colors"
            asChild
          >
            <Link to={`/job/${job._id}`}>Details</Link>
          </Button>

          {/* Sirf Admin ko dikhega */}
          {isAdmin && (
            <>
              {/* --- NAYA "View Applicants" BUTTON --- */}
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200 hover:border-blue-300 transition-colors"
                asChild
              >
                <Link to={`/admin/job/${job._id}/applicants`}>
                  <Users className="h-4 w-4" />
                </Link>
              </Button>
            
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 transition-colors"
                asChild
              >
                <Link to={`/admin/job/edit/${job._id}`}>
                  <Edit className="h-4 w-4" />
                </Link>
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300 transition-colors"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default JobCard;