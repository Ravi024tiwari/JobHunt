// File: backend/controllers/applicationController.js

import Application from "../Models/Application.Model.js";
import Job from "../models/Job.Model.js";
import User from "../models/User.Model.js";

/**
 * @desc    Apply for a job
 * @route   POST /api/v1/applications/:jobId/apply
 * @access  Private (User Only)
 */
export const applyForJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const applicantId = req.user._id;

    // 1. Check if user is a 'user' (not admin)
    if (req.user.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Admins cannot apply for jobs',
      });
    }

    // 2. Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // 3. Check if user has already applied for this job
    const alreadyApplied = await Application.findOne({ jobId, applicantId });
    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job',
      });
    }

    // 4. Check for resume file upload
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Resume is required (PDF format)',
      });
    }

    // 5. Create new application
    const application = await Application.create({
      jobId,
      applicantId,
      resumeUrl: req.file.path, // Cloudinary URL
      status: 'Applied',
    });

    res.status(201).json({
      success: true,
      message: 'Applied for job successfully',
      data: application,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Get all applications for the logged-in user
 * @route   GET /api/v1/applications/my-applications
 * @access  Private (User Only)
 */
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      // Job ki details populate karo
      .populate({
        path: 'jobId',
        select: 'title location salary jobType workMode company',//to populate the company resulte as well
        // Job ke andar company ki details populate karo
        populate: {
          path: 'company',
          select: 'name companyLogoUrl',
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Your applications fetched successfully',
      data: applications,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Get all applications for a specific job (Admin only)
 * @route   GET /api/v1/applications/job/:jobId
 * @access  Private (Admin Only)
 */
export const getApplicationsForJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;

    // [Optional Check] Verify ki job exist karti hai
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    //here its check that ki kye ye job shhi admin ne post ki hai ya nhi
    
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ // 403 = Forbidden
        success: false,
        message: 'Not authorized. You did not post this job.',
      });
    }

    const applications = await Application.find({ jobId: jobId })
      // Applicant (User) ki details populate karo
      .populate(
        'applicantId',
        'name email profilePictureUrl headline skills location'
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: `Applications for job ${job.title} fetched successfully`,
      jobTitle: job.title,
      data: applications,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Update application status (Admin only)
 * @route   PUT /api/v1/applications/:applicationId/status
 * @access  Private (Admin Only)
 */
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const applicationId = req.params.applicationId;

    // Check if status is valid
    const validStatus = ['Viewed', 'Selected', 'Rejected'];
    if (!status || !validStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: Viewed, Selected, Rejected',
      });
    }

    const application = await Application.findByIdAndUpdate(
      applicationId,
      { status: status }, // Naya status update karo
      { new: true, runValidators: true } // Naya document return karo
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: application,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};