import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  salary: {
    type: Number,
    default: 0,
  },
  jobPosition: {
    type: String,
    required: true,
  },
  jobType: {
    type: String,
    required: true,
    enum: ['full-time', 'part-time', 'contract', 'internship'],
  },
  
  // --- Naya Field (Aapka Suggestion) ---
  workMode: {
    type: String,
    required: true,
    enum: ['On-site', 'Remote', 'Hybrid'],
  },
  
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

// ... (index baaki waisa hi rahega) ...

const Job = mongoose.model('Job', jobSchema);
export default Job;