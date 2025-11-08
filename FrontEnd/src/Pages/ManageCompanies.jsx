import React from 'react';
// Aapke import paths
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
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
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
// --- 1. Imports ko 'companySlice' se update karein ---
import { 
  companySetLoading, 
  companySetError 
} from '../redux/companySlice.js'; // Path check karein
import { toast } from 'sonner';
import { Loader2, PlusCircle, Edit, Trash2, Building2, Globe } from 'lucide-react';

// --- Naya hook import ---
import { useFetchCompanies } from '../Hooks/useFetchCompanies.js'; // Path check karein

// Helper function
const getFallbackLetter = (name) => {
  if (!name) return 'C';
  const words = name.split(' ');
  if (words.length > 1) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name[0].toUpperCase();
};

const ManageCompanies = () => {
  const dispatch = useDispatch();
  
  // --- 2. Hook se data aur loading state lein ---
  // 'pageLoading' ab 'state.company.loading' se aa raha hai
  const { companies, loading: pageLoading, error, refetch } = useFetchCompanies();
  
  // Global auth loading ki ab yahaan zaroorat nahi hai

  // --- 3. Delete Company Logic (Updated) ---
  const handleDelete = async (companyId) => {
    if (!window.confirm('Are you sure you want to delete this company?')) {
      return;
    }
    
    // Action (delete) ke liye 'companySlice' ka loader use karein
    dispatch(companySetLoading(true));
    try {
      const response = await axios.delete(
        `http://localhost:8080/api/v1/deleteCompany/${companyId}`, // <-- Sahi URL
        { withCredentials: true }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        refetch(); // <-- List ko refresh karein (yeh loading ko false kar dega)
      } else {
        toast.error(response.data.message || 'Failed to delete');
        dispatch(companySetLoading(false)); // Error par bhi loading false karein
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete company';
      dispatch(companySetError(message)); // Error ko 'companySlice' mein set karein
      toast.error(message);
    }
  };


  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* --- Section 1: Header aur Add Button --- */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200/50">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Manage Companies
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Add, edit, or delete company profiles with ease.
            </p>
          </div>
          
          <Link to="/admin/create-company" className="w-full sm:w-auto">
            <Button className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-200 w-full sm:w-auto font-medium">
              <PlusCircle className="mr-2 h-5 w-5" />
              Add New Company
            </Button>
          </Link>
        </div>

        {/* --- Section 2: Existing Companies Table (Desktop) --- */}
        <Card className="border-slate-200/50 shadow-xl bg-white/90 backdrop-blur-sm overflow-hidden hidden md:block">
          <CardHeader className="bg-linear-to-r from-slate-50 to-blue-50/50 border-b border-slate-200/50 pb-4">
            <CardTitle className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-indigo-600" />
              Existing Companies
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80 border-b border-slate-200 hover:bg-slate-50/80">
                    <TableHead className="w-20 pl-6 py-4 font-semibold text-slate-700">Logo</TableHead>
                    <TableHead className="w-[35%] pl-4 py-4 font-semibold text-slate-700">Company Details</TableHead>
                    <TableHead className="w-[30%] pl-4 py-4 font-semibold text-slate-700">Industry</TableHead>
                    <TableHead className="w-[25%] text-right pr-6 py-4 font-semibold text-slate-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageLoading ? (
                    // Loading State
                    <TableRow>
                      <TableCell colSpan="4" className="h-64">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                          <p className="text-sm text-slate-500 font-medium">Loading companies...</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : companies.length === 0 ? (
                      // Empty State
                      <TableRow>
                        <TableCell colSpan="4" className="h-64">
                          <div className="flex flex-col items-center justify-center gap-3 text-slate-500">
                            <div className="p-4 bg-slate-100 rounded-full">
                              <Building2 className="h-12 w-12 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-700">No Companies Found</h3>
                            <p className="text-sm text-slate-500">Get started by adding your first company profile.</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                    // Data State
                    companies.map((company, index) => (
                      <TableRow 
                        key={company._id} 
                        className="border-b border-slate-100 hover:bg-linear-to-r hover:from-blue-50/50 hover:to-indigo-50/30 transition-colors duration-150"
                      >
                        {/* --- Logo --- */}
                        <TableCell className="pl-6 py-4">
                          <Avatar className="h-12 w-12 ring-2 ring-slate-200 ring-offset-2">
                            <AvatarImage src={company.companyLogoUrl} alt={company.name} className="object-contain" />
                            <AvatarFallback className="bg-linear-to-br from-indigo-500 to-blue-600 text-white font-semibold text-sm">
                              {getFallbackLetter(company.name)}
                            </AvatarFallback>
                          </Avatar>
                        </TableCell>
                        
                        {/* --- Company Details --- */}
                        <TableCell className="py-4 pl-4">
                          <div className="space-y-1">
                            <div className="text-sm font-semibold text-slate-900">{company.name}</div>
                            <div className="text-xs text-blue-600 truncate max-w-xs">
                              <Globe className="inline h-3 w-3 mr-1.5" />
                              <Link to={`${company.website}`} >
                              {company.website || 'No website available'}
                              </Link>
                            </div>
                          </div>
                        </TableCell>
                        
                        {/* --- Industry Badge --- */}
                        <TableCell className="py-4 pl-4">
                          <Badge 
                            variant="secondary" 
                            className="bg-linear-to-r from-blue-100 to-indigo-100 text-indigo-700 border-indigo-200/50 font-medium px-3 py-1 shadow-sm"
                          >
                            {company.industry || 'N/A'}
                          </Badge>
                        </TableCell>
                        
                        {/* --- Actions --- */}
                        <TableCell className="text-right pr-6 py-4">
                          <div className="flex gap-2 justify-end">
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-9 w-9 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 shadow-sm hover:shadow transition-all duration-200" 
                              asChild
                            >
                              <Link to={`/admin/company/edit/${company._id}`}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-9 w-9 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300 shadow-sm hover:shadow transition-all duration-200"
                              onClick={() => handleDelete(company._id)}
                              disabled={pageLoading} // <-- 4. 'companySlice' loading state ka istemaal karein
                            >
                              {pageLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* --- Section 3: Mobile Card View --- */}
        <div className="md:hidden space-y-4">
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-slate-200/50">
            <div className="flex items-center gap-2 text-slate-800">
              <Building2 className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold">Existing Companies</h2>
            </div>
          </div>

          {pageLoading ? (
            // Mobile Loading State
            <div className="flex flex-col items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-200/50">
              <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
              <p className="text-sm text-slate-500 font-medium mt-3">Loading companies...</p>
            </div>
          ) : companies.length === 0 ? (
            // Mobile Empty State
            <div className="flex flex-col items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-200/50">
              <div className="p-4 bg-slate-100 rounded-full">
                <Building2 className="h-12 w-12 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mt-3">No Companies Found</h3>
              <p className="text-sm text-slate-500 text-center px-4">Get started by adding your first company profile.</p>
            </div>
          ) : (
            // Mobile Company Cards
            companies.map((company) => (
              <Card 
                key={company._id} 
                className="border-slate-200/50 shadow-lg bg-white/90 backdrop-blur-sm overflow-hidden hover:shadow-xl transition-shadow duration-200"
              >
                <CardContent className="p-4 space-y-4">
                  {/* Company Header */}
                  <div className="flex items-start gap-3">
                    <Avatar className="h-14 w-14 ring-2 ring-slate-200 ring-offset-2 shrink-0">
                      <AvatarImage src={company.companyLogoUrl} alt={company.name} className="object-contain" />
                      <AvatarFallback className="bg-linear-to-br from-indigo-500 to-blue-600 text-white font-semibold">
                        {getFallbackLetter(company.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 text-base truncate">{company.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <Globe className="h-3 w-3 shrink-0" />
                        <span className="truncate">{company.website || 'No website'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Industry Badge */}
                  <div>
                    <Badge 
                      variant="secondary" 
                      className="bg-linear-to-r from-blue-100 to-indigo-100 text-indigo-700 border-indigo-200/50 font-medium px-3 py-1.5 shadow-sm"
                    >
                      {company.industry || 'N/A'}
                    </Badge>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    <Button 
                      variant="outline" 
                      className="flex-1 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 font-medium" 
                      asChild
                    >
                      <Link to={`/admin/company/edit/${company._id}`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300 font-medium"
                      onClick={() => handleDelete(company._id)}
                      disabled={pageLoading} // <-- 5. 'companySlice' loading state ka istemaal karein
                    >
                      {pageLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="mr-2 h-4 w-4" />
                      )}
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageCompanies;