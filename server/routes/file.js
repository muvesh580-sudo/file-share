const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { uploadFile, getFile } = require('../controllers/fileController');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname))
});
const upload = multer({ storage });


const File = require('../models/file');
router.post('/upload', auth, upload.single('file'), uploadFile);
router.get('/recent', auth, async (req, res) => {
  const files = await File.find({ user: req.user.id }).sort({ _id: -1 }).limit(10);
  res.json({ files });
});
router.get('/:id', getFile);

module.exports = router;
