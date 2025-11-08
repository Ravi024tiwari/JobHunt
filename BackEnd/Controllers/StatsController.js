import Job from '../models/Job.Model.js';
import User from '../models/User.Model.js';
import Company from '../models/Company.Model.js';
import Application from '../Models/Application.Model.js';

/**
 * @desc    Get Admin Dashboard Stats
 * @route   GET /api/v1/dashboard/stats
 * @access  Private (Admin)
 */
//Here we counting the stats of my website for the admin of the website
export const getDashboardStats = async (req, res) => {
  try {
    // 1. Total jobs count
    const totalJobs = await Job.countDocuments();
    
    // 2. Total users count (sirf 'user' role waale)
    const totalUsers = await User.countDocuments({ role: 'user' });
    
    // 3. Total companies count
    const totalCompanies = await Company.countDocuments();
    
    // 4. Total applications count
    const totalApplications = await Application.countDocuments();
    
    // Nayi applications (jo 'Applied' status mein hain)
    const newApplications = await Application.countDocuments({ status: 'Applied' });

    res.status(200).json({
      success: true,
      message: 'Dashboard stats fetched successfully',
      data: {
        totalJobs,
        totalUsers,
        totalCompanies,
        totalApplications,
        newApplications,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};