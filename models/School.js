const mongoose = require('mongoose');

const SchoolSchema = new mongoose.Schema({
  // CSV fields
  Name: {
    type: String,
    trim: true
  },
  EIIN: {
    type: String,
    trim: true
  },
  Location: {
    type: String,
    trim: true
  },
  Type: {
    type: String,
    trim: true
  },

  // Backward-compatible / legacy fields
  name: {
    type: String,
    trim: true
  },
  district: {
    type: String,
    trim: true
  },
  division: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    trim: true
  },
  DIVISION_NAME: {
    type: String,
    trim: true
  },
  DISTRICT_NAME: {
    type: String,
    trim: true
  },
  THANA_NAME: {
    type: String,
    trim: true
  },
  SCHOOL_NAME: {
    type: String,
    trim: true
  },
  INSTITUTE_NAME_NEW: {
    type: String,
    trim: true
  },
  TYP: {
    type: String,
    trim: true
  },
  LVL: {
    type: String,
    trim: true
  },
  POST_OFFICE: {
    type: String,
    trim: true
  },
  LOCATION: {
    type: String,
    trim: true
  },
  MOBPHONE: {
    type: mongoose.Schema.Types.Mixed
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
}, { strict: false }); // Allow unknown or new fields

// Text index for flexible search
SchoolSchema.index({
  Name: 'text',
  Location: 'text',
  Type: 'text',
  EIIN: 'text',
  name: 'text',
  district: 'text',
  division: 'text',
  SCHOOL_NAME: 'text',
  INSTITUTE_NAME_NEW: 'text'
});

module.exports = mongoose.model('School', SchoolSchema);
