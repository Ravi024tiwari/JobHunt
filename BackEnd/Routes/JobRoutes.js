// File: backend/routes/jobRoutes.js
import { Router } from 'express';
import {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyPostedJobs, // <-- Naya import
} from '../Controllers/jobController.js';

import { protect,admin } from '../Middleware/authMiddleware.js';

const jobRouter = Router();

// --- Admin Routes ---
jobRouter.post('/createjob', protect, admin, createJob);
jobRouter.put('/updateJob/:id', protect, admin, updateJob);
jobRouter.delete('/deleteJob/:id', protect, admin, deleteJob);

// --- NAYA ADMIN ROUTE (Yahaan add karein) ---
jobRouter.get('/my-jobs', protect, admin, getMyPostedJobs);

// --- Public Routes ---
jobRouter.get('/getallJobs', getAllJobs); // Saare jobs (filtering ke saath)
jobRouter.get('/singlejob/:id', getJobById); // Ek job

export { jobRouter };