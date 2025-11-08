import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  companyLogoUrl: {
    type: String,
    default: '',
  },
  
  // --- Naye Suggested Fields ---
  website: {
    type: String,
    trim: true,
    default: '',
  },
  industry: {
    type: String,
    trim: true,
    default: '', // e.g., "Information Technology", "Marketing"
  },
  location: {
    type: String, // e.g., "Bilaspur, Chhattisgarh"
    trim: true,
    default: '',
  },
  companySize: {
    type: String, // e.g., "1-50", "51-200", "501-1000"
    trim: true,
    default: '',
  },
  // --- End Naye Fields ---

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

const Company = mongoose.model('Company', companySchema);
export default Company;