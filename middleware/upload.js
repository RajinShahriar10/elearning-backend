const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ✅ Ensure folder exists before saving
const ensureDirExists = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// ✅ Set storage engine
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = './uploads/';

    // Handle different upload types
    if (file.fieldname === 'thumbnail') {
      uploadPath = './uploads/thumbnails/';
    } else if (file.fieldname === 'avatar') {
      uploadPath = './uploads/avatars/';
    } else if (file.fieldname === 'resource') {
      uploadPath = './uploads/resources/';
    }

    // ✅ Create folder if it doesn’t exist
    ensureDirExists(uploadPath);

    cb(null, uploadPath);
  },

  // ✅ Generate unique file name
  filename: function (req, file, cb) {
    const uniqueName = `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// ✅ Validate file types
function checkFileType(file, cb) {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|mp4|avi|mov/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error('Error: Invalid file type! Only images, videos, and documents are allowed.'));
  }
}

// ✅ Initialize upload instance
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

module.exports = upload;
