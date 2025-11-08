// File: backend/config/cloudinary.js
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from 'dotenv';

dotenv.config();

// Cloudinary ko configure karna
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer ke liye storage engine setup karna
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: (req, file) => {
    let resourceType = 'image'; // Default
    let allowedFormats = ['jpeg', 'png', 'jpg'];

    // Check karein ki file PDF hai ya nahi
    if (file.mimetype === 'application/pdf') {
      resourceType = 'raw'; // PDF ke liye 'raw' set karein
      allowedFormats = ['pdf'];
    }
    return {
      folder: 'JobPortal',
      allowed_formats: allowedFormats,
      resource_type: resourceType, // Yahaan dynamic resource_type set karein
    };
  }
});

export { cloudinary, storage };