// File: backend/middlewares/uploadMiddleware.js
import multer from 'multer';
import { storage } from '../config/cloudinary.js';

// Multer ko storage engine ke saath initialize karna
const upload = multer({ 
  storage: storage,
  // File size limit (optional): Jaise 5MB
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

export default upload;