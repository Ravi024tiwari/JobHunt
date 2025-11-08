import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  // --- Authentication Fields ---
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    select: false, // Taaki password default queries mein na aaye
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },

  // --- Profile Fields ---
  name: {
    type: String,
    required: true,
    trim: true,
  },
  headline: {
    type: String, // e.g., "MERN Stack Developer"
    trim: true,
    default: '',
  },
  location: {
    type: String,
    trim: true,
    default: '',
  },
  skills: {
    type: [String], // Skills ka array, e.g., ['React', 'Node.js']
    default: [],
  },
  education: {
    type: String,
    default: '',
  },
  profilePictureUrl: {
    type: String,
    default: '',
  },
 workMode: {
    type: String,
    enum: ['On-site', 'Remote', 'Hybrid'],
  },
  
  // --- Job Preference Fields (Aapka naya suggestion) ---
  preferredLocations: {
    type: [String], // e.g., ['Bilaspur', 'Raipur', 'Remote']
    default: [],
  },
  jobType: {
    type: [String], // User ek se zyada type ke liye open ho sakta hai
    enum: ['full-time', 'part-time', 'contract', 'internship'],
    default: [],
  },
  
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;