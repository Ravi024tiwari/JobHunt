import Job from "../models/Job.Model.js";
import Company from "../models/Company.Model.js";
import Application from "../Models/Application.Model.js";

/**
 * @desc    Create a new job
 * @route   POST /api/v1/jobs
 * @access  Private (Admin)
 */
export const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      company, // Company ID
      location,
      salary,
      jobPosition,
      jobType,
      workMode,
    } = req.body;

    const companyExists = await Company.findById(company);
    if (!companyExists) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    const job = await Job.create({
      title,
      description,
      company,
      location,
      salary,
      jobPosition,
      jobType,
      workMode,
      postedBy: req.user._id, // Logged-in admin user ki ID
    });

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Get all jobs (with filtering, searching, and pagination)
 * @route   GET /api/v1/jobs
 * @access  Public
 */
export const getAllJobs = async (req, res) => {
  try {
    const filters = {};
    const { location, jobType, workMode, company, search } = req.query;

    if (location) filters.location = new RegExp(location, 'i');
    if (jobType) filters.jobType = jobType;
    if (workMode) filters.workMode = workMode;
    if (company) filters.company = company;
    if (search) filters.$text = { $search: search };

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const jobs = await Job.find(filters)
      .populate('company', 'name companyLogoUrl')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalJobs = await Job.countDocuments(filters);
    const totalPages = Math.ceil(totalJobs / limit);

    res.status(200).json({
      success: true,
      message: 'Jobs fetched successfully',
      data: jobs,
      pagination: {
        totalJobs,
        totalPages,
        currentPage: page,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Get single job by ID
 * @route   GET /api/v1/jobs/:id
 * @access  Public
 */
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate(
        'company',
        'name companyLogoUrl description industry website'
      )
      // --- YEH RAHA AAPKA SUGGESTION ---
      .populate('postedBy', 'name profilePictureUrl'); // Admin ki details

    if (job) {
      res.status(200).json({
        success: true,
        message: 'Job fetched successfully',
        data: job,
      });
    } else {
      res.status(404).json({ success: false, message: 'Job not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

//get all jobs created by logged in admin in dashboard
export const getMyPostedJobs = async (req, res) => {
  try {
    // req.user._id humein 'protect' middleware se mil raha hai
    const jobs = await Job.find({ postedBy: req.user._id })
      .populate('company', 'name companyLogoUrl') // Company ki details
      .sort({ createdAt: -1 }); // Naye jobs pehle

    res.status(200).json({
      success: true,
      message: 'Your posted jobs fetched successfully',
      data: jobs,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
/**
 * @desc    Update a job
 * @route   PUT /api/v1/jobs/:id
 * @access  Private (Admin)
 */
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // --- YEH RAHA AAPKA DUSRA SUGGESTION ---
    // Check: Sirf job post karne wala admin hi update kar sakta hai
    // (Yeh 'admin' middleware ke BAAD chalega)
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized. You did not post this job.',
      });
    }
    // --- END CHECK ---

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Delete a job
 * @route   DELETE /api/v1/jobs/:id
 * @access  Private (Admin)
 */
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // --- YEH BHI AAPKA SUGGESTION HAI ---
    // Check: Sirf job post karne wala admin hi delete kar sakta hai
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized. You did not post this job.',
      });
    }
    // --- END CHECK ---

    // Cascading Delete: Is job se related saari applications delete kar do
    await Application.deleteMany({ jobId: req.params.id });

    // Ab job ko delete karo
    await Job.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Job and associated applications deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};