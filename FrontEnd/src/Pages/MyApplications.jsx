import React from 'react';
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
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Loader2, FileText, ArrowLeft, Briefcase } from 'lucide-react';

// Naya hook import karein
import { useFetchMyApplications } from '../Hooks/useFetchMyApplications.js'; // Path check karein

// Helper function: Company name ke pehle do letters ka fallback avatar
const getFallbackLetter = (name) => {
  if (!name) return 'C';
  const words = name.split(' ');
  if (words.length > 1) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name[0].toUpperCase();
};

// Status ke hisaab se color dene ke liye helper
const getStatusBadge = (status) => {
  switch (status) {
    case 'Selected':
      return 'bg-green-100 text-green-700 border-green-200 shadow-sm';
    case 'Rejected':
      return 'bg-red-100 text-red-700 border-red-200 shadow-sm';
    case 'Viewed':
      return 'bg-blue-100 text-blue-700 border-blue-200 shadow-sm';
    default: // Applied
      return 'bg-yellow-100 text-yellow-700 border-yellow-200 shadow-sm';
  }
};

// Simple date format
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};


const MyApplications = () => {
  // Hook se data lein
  const { applications, loading, error } = useFetchMyApplications();
  console.log("The my application data from backend:",applications)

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
            <Link to="/dashboard">
              <ArrowLeft className="h-5 w-5 text-indigo-600" />
            </Link>
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              My Applications
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Track the status of all jobs you've applied for.
            </p>
          </div>
        </div>

        {/* --- Section 2: Applications Table (Desktop View) --- */}
        <Card className="border-slate-200/50 shadow-xl bg-white/90 backdrop-blur-sm overflow-hidden hidden md:block">
          <CardHeader className="bg-linear-to-r from-slate-50 to-blue-50/50 border-b border-slate-200/50 pb-4">
            <CardTitle className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              Application History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80 border-b border-slate-200 hover:bg-slate-50/80">
                    <TableHead className="pl-6 py-4 font-semibold text-slate-700 w-2/5">Company</TableHead>
                    <TableHead className="py-4 font-semibold text-slate-700 w-2/5">Job Title</TableHead>
                    <TableHead className="py-4 font-semibold text-slate-700 w-1/5">Applied On</TableHead>
                    <TableHead className="text-right pr-6 py-4 font-semibold text-slate-700 w-1/5">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan="4" className="h-64">
                        <div className="flex justify-center items-center">
                          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : applications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan="4" className="h-64">
                        <div className="flex flex-col items-center justify-center gap-3 text-slate-500">
                          <Briefcase className="h-12 w-12 text-slate-400" />
                          <h3 className="text-lg font-semibold text-slate-700">No Applications Found</h3>
                          <p className="text-sm text-slate-500">You haven't applied for any jobs yet.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    applications.map((app) => (
                      // --- FIX YAHAN HAI: Check karein ki app.jobId null toh nahi ---
                      app.jobId && (
                        <TableRow key={app._id} className="border-b border-slate-100 hover:bg-gray-50/50">
                          {/* Company */}
                          <TableCell className="pl-6 py-4">
                            <Link 
                              // --- FIX YAHAN HAI: Optional chaining (?.) add karein ---
                              to={`/company/${app.jobId.company?._id}`}
                              className="flex items-center gap-3 group"
                            >
                              <Avatar className="h-10 w-10 ring-2 ring-slate-200 ring-offset-2">
                                <AvatarImage src={app.jobId.company?.companyLogoUrl} alt={app.jobId.company?.name} className="object-contain" />
                                <AvatarFallback>{getFallbackLetter(app.jobId.company?.name)}</AvatarFallback>
                              </Avatar>
                              <span className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">
                                {app.jobId.company?.name || 'Company Deleted'}
                              </span>
                            </Link>
                          </TableCell>
                          
                          {/* Job Title */}
                          <TableCell className="py-4">
                            <Link 
                              to={`/job/${app.jobId._id}`}
                              className="font-medium text-slate-700 hover:text-indigo-600 hover:underline"
                            >
                              {app.jobId.title}
                            </Link>
                          </TableCell>
                          
                          {/* Applied On */}
                          <TableCell className="py-4 text-slate-600">
                            {formatDate(app.createdAt)}
                          </TableCell>
                          
                          {/* Status */}
                          <TableCell className="text-right pr-6 py-4">
                            <Badge 
                              variant="secondary" 
                              className={`font-medium capitalize ${getStatusBadge(app.status)}`}
                            >
                              {app.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      )
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* --- Section 3: Applications Card List (Mobile View) --- */}
        <div className="md:hidden space-y-4">
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-slate-200/50">
            <div className="flex items-center gap-2 text-slate-800">
              <FileText className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold">Application History</h2>
            </div>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center h-64 bg-white/80 rounded-lg">
              <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
            </div>
          ) : applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 bg-white/80 rounded-lg text-slate-500">
              {/* ... (empty state) ... */}
            </div>
          ) : (
            applications.map((app) => (
              // --- FIX YAHAN BHI HAI: Check karein ki app.jobId null toh nahi ---
              app.jobId && (
                <Card key={app._id} className="border-slate-200/50 shadow-lg bg-white/90 backdrop-blur-sm overflow-hidden">
                  <CardContent className="p-4 space-y-3">
                    {/* Header */}
                    <div className="flex items-start gap-3">
                      <Avatar className="h-12 w-12 ring-2 ring-slate-200 ring-offset-2 shrink-0">
                        {/* --- Optional Chaining (?.) add karein --- */}
                        <AvatarImage src={app.jobId.company?.companyLogoUrl} alt={app.jobId.company?.name} className="object-contain" />
                        <AvatarFallback>{getFallbackLetter(app.jobId.company?.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <Link to={`/job/${app.jobId._id}`}>
                          <h3 className="font-semibold text-slate-900 text-base truncate hover:text-indigo-600">
                            {app.jobId.title}
                          </h3>
                        </Link>
                        <Link to={`/company/${app.jobId.company?._id}`}>
                          <p className="text-sm text-slate-600 truncate hover:underline">
                            {app.jobId.company?.name || 'Company Deleted'}
                          </p>
                        </Link>
                      </div>
                    </div>
                    {/* Status */}
                    <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                       <p className="text-xs text-slate-500">Applied: {formatDate(app.createdAt)}</p>
                       <Badge 
                          variant="secondary" 
                          className={`font-medium capitalize ${getStatusBadge(app.status)}`}
                        >
                          {app.status}
                        </Badge>
                    </div>
                  </CardContent>
                </Card>
              )
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default MyApplications;