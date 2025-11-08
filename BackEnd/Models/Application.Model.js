import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  // Kis job ke liye apply kiya
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  // Kis user ne apply kiya
  applicantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resumeUrl: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Applied', 'Viewed', 'Selected', 'Rejected'],
    default: 'Applied',
  },
}, { timestamps: true });

const Application = mongoose.model('Application', applicationSchema);
export default Application;