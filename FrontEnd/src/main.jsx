
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css'; // Tailwind CSS

import { createBrowserRouter,RouterProvider } from 'react-router-dom';


// --- Naye Imports ---
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store,persistor } from './redux/store.js';
import HomePage from './Pages/Home.jsx';
import RegisterPage from './Pages/Register.jsx';
import LoginPage from './Pages/UserLogin.jsx';
import AdminLoginPage from './Pages/AdmnLogin.jsx';
import AdminDashboard from './Pages/AdminDashboard.jsx';
import UserDashboard from './Pages/UserDashboard.jsx';
import AdminProfile from './Pages/AdminProfileUpdate.jsx';
import RegisteredUsers from './Pages/RegisteredUsers.jsx';

// --- End Naye Imports ---
//----COMPANY COMPONENTS -----
import CreateCompany from './Pages/CreateCompany.jsx';
import ManageCompanies from './Pages/ManageCompanies.jsx';
import EditCompany from './Pages/EditCompany.jsx';

//----JOBS COMPONENTS----
import CreateJob from './Pages/CreateJob.jsx';
import JobDetailsPage from './Pages/JobDetailsPage.jsx';
import ManageJobs from './Pages/ManageJobs.jsx';
import EditJob from './Pages/EditJob.jsx';
import JobApplicants from './Pages/JobApplicants.jsx';
import MyApplications from './Pages/MyApplications.jsx';

import ProtectedRoute from './Pages/ProtectedRoute.jsx';



const router =createBrowserRouter([
  {
    path:"/",
    element:<App />,

    children :[
      {
        path:"/",
        element:<HomePage />
      },
      {
        path:"/register",
        element:<RegisterPage />
      },
      {
        path:"/login",
        element:<LoginPage />
      },
      {
        path:"/admin-login",
        element:<AdminLoginPage />
      },
      { 
        path: '/job/:id', // <-- NAYA ROUTE
        element: <JobDetailsPage /> 
      },
      // --- Admin Protected Routes ---
      {
        element: <ProtectedRoute adminOnly={true} />, // 1. Yahaan 'Admin' guard lagaya
        children: [
          // 2. Ab yeh saare routes sirf Admin hi dekh sakta hai
          { path: '/admin/dashboard',
            element: <AdminDashboard /> },
          { 
            path: '/admin/profile', // route for profile-update
            element: <AdminProfile /> 
          },
         { 
            path: '/admin/manage-companies',
            element: <ManageCompanies /> 
          },
          { 
            path: '/admin/create-company', // <-- NAYA ROUTE
            element: <CreateCompany /> 
          },
          { 
            path: '/admin/company/edit/:id', // <-- NAYA ROUTE
            element: <EditCompany /> 
          },
          { 
            path: '/admin/create-job', // <-- NAYA ROUTE
            element: <CreateJob /> 
          },
          { 
            path: '/admin/manage-jobs', // <-- NAYA ROUTE
            element: <ManageJobs /> 
          },
          { 
            path: '/admin/job/edit/:id', // <-- NAYA ROUTE
            element: <EditJob /> 
          },
          { 
            path: '/admin/job/:jobId/applicants', // <-- YEH NAYA ROUTE HAI ITS FOR FETCHING THE ALL THE APPLICANTS FOR THT JOBS
            element: <JobApplicants /> 
          },
          {
            path:"/admin/manage-users",
            element:<RegisteredUsers/>
          }
          
         //{ path: '/admin/manage-companies', element: <ManageCompaniesPage /> },
        ]
      },
      {
        element: <ProtectedRoute />, // Wrapper jo sirf 'login' check karega
        children: [
          { path: '/dashboard', element: <UserDashboard /> },
          { path: '/profile', element: <AdminProfile /> },
          { 
             path: '/my-applications', // <-- YEH NAYA ROUTE HAI
             element: <MyApplications /> 
          },
        ]
      }
    ]
  }
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Store ko provide karein */}
    <Provider store={store}>
      {/* PersistGate ko add karein */}
      <PersistGate loading={null} persistor={persistor}>
        <RouterProvider router={router} />
      </PersistGate>
    </Provider>
  </React.StrictMode>
);