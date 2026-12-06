// Auth guards + image upload
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { UPLOAD_DIR } = require('./config');
const { uid } = require('./utils');

const requireUser = (req, res, next) =>
  req.session.userId ? next() : res.status(401).json({ error: 'Please log in first.' });

const requireAdmin = (req, res, next) =>
  req.session.isAdmin ? next() : res.status(401).json({ error: 'Admin login required.' });

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) =>
      cb(null, Date.now() + '-' + uid() + (path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.jpg')),
  }),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)),
});

module.exports = { requireUser, requireAdmin, upload };
