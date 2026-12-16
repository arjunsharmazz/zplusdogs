// Auth guards + image upload (images are stored in MongoDB GridFS, not on disk)
const path = require('path');
const multer = require('multer');
const { storeFile } = require('./db');
const { uid } = require('./utils');

const requireUser = (req, res, next) =>
  req.session.userId ? next() : res.status(401).json({ error: 'Please log in first.' });

const requireAdmin = (req, res, next) =>
  req.session.isAdmin ? next() : res.status(401).json({ error: 'Admin login required.' });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)),
});

// save the uploaded file (from multer) to MongoDB and return its public URL, e.g. /uploads/1734…-ab12.jpg
async function saveUpload(file) {
  if (!file) return null;
  const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.jpg';
  return storeFile(Date.now() + '-' + uid() + ext, file.buffer, file.mimetype);
}

module.exports = { requireUser, requireAdmin, upload, saveUpload };
