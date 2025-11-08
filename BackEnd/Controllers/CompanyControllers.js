import Company from '../models/Company.Model.js';
import Job from '../models/Job.Model.js'; // Hum jobs ko check karne ke liye import kar rahe hain

/**
 * @desc    Create a new company
 * @route   POST /api/v1/company
 * @access  Private (Admin)
 */
export const createCompany = async (req, res) => {
  try {
    const { name, description, website, industry, location, companySize } = req.body;

    // 1. Check if company already exists
    const companyExists = await Company.findOne({ name });
    if (companyExists) {
      return res.status(400).json({
        success: false,
        message: 'Company with this name already exists',
      });
    }

    // 2. Create new company object
    const company = new Company({
      name,
      description,
      website,
      industry,
      location,
      companySize,
      createdBy: req.user._id, // 'protect' middleware se
    });

    // 3. Check for company logo upload
    if (req.file) {
      company.companyLogoUrl = req.file.path; // Cloudinary URL
    }

    // 4. Save to database
    const createdCompany = await company.save();

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: createdCompany,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Get all companies
 * @route   GET /api/v1/company
 * @access  Public
 */
export const getAllCompanies = async (req, res) => {
  try {
    const companies = await Company.find({});
    res.status(200).json({
      success: true,
      message: 'Companies fetched successfully',
      data: companies,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Get single company by ID
 * @route   GET /api/v1/company/:id
 * @access  Public
 */
export const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (company) {
      res.status(200).json({
        success: true,
        message: 'Company fetched successfully',
        data: company,
      });
    } else {
      res.status(404).json({ success: false, message: 'Company not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Update a company
 * @route   PUT /api/v1/company/:id
 * @access  Private (Admin)
 */
export const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);//Here we get that company that we want to update

    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
     //HERE WE USE THE CHECK THAT ONLY OWNER OF THE COMPANY WILL UPDATE THE COMPANY DETAILS
     if (company.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ // 403 = Forbidden
        success: false,
        message: 'Not authorized. You did not create this company.',
      });
    }
    // Update text fields
    company.name = req.body.name || company.name;
    company.description = req.body.description || company.description;
    company.website = req.body.website || company.website;
    company.industry = req.body.industry || company.industry;
    company.location = req.body.location || company.location;
    company.companySize = req.body.companySize || company.companySize;

    // Update company logo if a new one is uploaded
    if (req.file) {
      company.companyLogoUrl = req.file.path; // Cloudinary URL
    }

    const updatedCompany = await company.save();

    res.status(200).json({
      success: true,
      message: 'Company updated successfully',
      data: updatedCompany,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @desc    Delete a company
 * @route   DELETE /api/v1/company/:id
 * @access  Private (Admin)
 */
export const deleteCompany = async (req, res) => {
  try {
    const companyId = req.params.id;
    
    // 1. Check if company exists
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
    //CHECK THAT ONLY OWNER OF THAT COMPANY WILL DELETE THAT COMPANY
    // Check: Kya yeh admin is company ka owner hai?
    if (company.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ // 403 = Forbidden
        success: false,
        message: 'Not authorized. You did not create this company.',
      });
    }
    // 2. Check if any jobs are associated with this company
    const jobs = await Job.find({ company: companyId });
    if (jobs.length > 0) {
      // Hum delete karne se rok rahe hain
      return res.status(400).json({
        success: false,
        message: 'Cannot delete company. It has active job postings. Please delete jobs first.',
      });
    }

    // 3. Delete the company
    await Company.deleteOne({ _id: companyId });

    res.status(200).json({
      success: true,
      message: 'Company deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};