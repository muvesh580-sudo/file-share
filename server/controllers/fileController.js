const multer = require('multer');
const File = require('../models/file');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

exports.uploadFile = async (req, res) => {
  const { expiresIn } = req.body;
  const file = req.file;
  const id = uuidv4();
  const expiresAt = new Date(Date.now() + (parseInt(expiresIn) || 3600) * 1000);
  try {
    await File.create({
      id,
      user: req.user.id,
      filename: file.filename,
      originalname: file.originalname,
      expiresAt
    });
    res.json({ url: `/api/file/${id}` });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed' });
  }
};

exports.getFile = async (req, res) => {
  const { id } = req.params;
  try {
    const file = await File.findOne({ id });
    if (!file || new Date() > file.expiresAt) return res.status(404).json({ message: 'Link expired' });
    res.download(path.join(uploadDir, file.filename), file.originalname);
  } catch (err) {
    res.status(404).json({ message: 'Link expired' });
  }
};
