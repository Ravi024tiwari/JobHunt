// File: backend/routes/applicationRoutes.js
import { Router } from 'express';

import {
  applyForJob,
  getMyApplications,
  getApplicationsForJob,
  updateApplicationStatus,
} from '../Controllers/Application.Controllers.js';

import { protect, admin } from '../Middleware/authMiddleware.js';
import upload from '../Middleware/uploadMiddleware.js'; // Resume upload ke liye

const applicationRouter = Router();

// --- User Routes ---
applicationRouter.post(
  '/applyJob/:jobId',
  protect,
  upload.single('resume'), // Resume upload middleware
  applyForJob
);

applicationRouter.get('/my-applications', protect, getMyApplications);

// --- Admin Routes ---
applicationRouter.get(
  '/job/:jobId',
  protect,
  admin,
  getApplicationsForJob
);

applicationRouter.put(
  '/updatestatus/:applicationId',
  protect,
  admin,
  updateApplicationStatus
);

export { applicationRouter };