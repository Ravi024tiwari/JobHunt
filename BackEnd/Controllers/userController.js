import User from "../models/User.Model.js";


export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');

    if (user) {
      // Naya Response Format
      res.status(200).json({
        success: true,
        message: 'Profile fetched successfully',
        data: user,
      });
    } else {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server Error' 
    });
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/v1/users/profile
 * @access  Private (User/Admin)
 */
export const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      // req.body se text fields update karna
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.headline = req.body.headline || user.headline;
      user.location = req.body.location || user.location;
      user.education = req.body.education || user.education;
      
      if (req.body.skills) {
        user.skills = req.body.skills.split(',').map(skill => skill.trim());
      }
      
      if(req.body.preferredLocations) {
        user.preferredLocations = req.body.preferredLocations.split(',').map(loc => loc.trim());
      }
      if(req.body.jobType) {
        user.jobType = req.body.jobType.split(',');
      }
      if(req.body.workMode) {
        user.workMode = req.body.workMode.split(',');
      }

      // File Upload Logic
      if (req.file) {
        user.profilePictureUrl = req.file.path; //isko cloudinary pr bhi upload krna hoga

      }

      const updatedUser = await user.save();

      // Naya Response Format (data object ke andar)
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully', // Yeh toast mein dikhega
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          profilePictureUrl: updatedUser.profilePictureUrl,
          headline: updatedUser.headline,
          skills: updatedUser.skills,
          location: updatedUser.location,
          education: updatedUser.education,
          preferredLocations: updatedUser.preferredLocations,
          jobType: updatedUser.jobType,
          workMode: updatedUser.workMode,
        }
      });

    } else {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server Error' 
    });
  }
};

// --- Admin Only Controllers ---

/**
 * @desc    Get all users
 * @route   GET /api/v1/users
 * @access  Private (Admin)
 */
export const getAllUsers = async (req, res) => {
  try {
    // Saare users ko find karo aur password hide kar do
    const users = await User.find({}).select('-password');

    res.status(200).json({
      success: true,
      message: 'All users fetched successfully',
      data: users,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
    });
  }
};
/**
 * @desc    Delete a user
 * @route   DELETE /api/v1/users/:id
 * @access  Private (Admin)
 */
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // Important Check: Admin ko khud ko delete karne se rokna
      if (user._id.equals(req.user._id)) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete admin user (yourself)',
        });
      }

      // [Optional] Hum yahaan check kar sakte hain ki user ne koi job ya application toh post nahi ki
      // e.g., await Job.deleteMany({ postedBy: user._id });
      // e.g., await Application.deleteMany({ applicantId: user._id });

      await User.deleteOne({ _id: user._id });

      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
    });
  }
};