import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalContent: {
    type: String,
    required: true
  },
  redactedContent: {
    type: String,
    required: true
  },
  fileHash: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  analysis: {
    issue_type: String,
    root_cause: String,
    suggested_fix: String,
    severity: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium'
    },
    categories: [String],
    summary: String,
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 75
    }
  },
  status: {
    type: String,
    enum: ['Pending', 'Analyzed', 'Error'],
    default: 'Pending'
  },
  fileType: {
    type: String,
    default: 'Unknown'
  },
  isDuplicate: {
    type: Boolean,
    default: false
  },
  uploadCount: {
    type: Number,
    default: 1
  },
  firstUploadedAt: {
    type: Date
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

logSchema.index({ uploadedAt: -1 });

export default mongoose.model('Log', logSchema);
