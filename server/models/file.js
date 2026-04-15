const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  filename: String,
  originalname: String,
  expiresAt: Date,
  id: { type: String, unique: true },
});

module.exports = mongoose.model('File', fileSchema);
