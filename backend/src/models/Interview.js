// backend/models/interview.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const interviewSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'user',
    required: true,
  },
  jobPosition: {
    type: String,
    required: true,
    trim: true,
    minLength: 3,
    maxLength: 100
  },
  companyName: {
    type: String,
    trim: true,
    minLength: 1,
    maxLength: 100
  },
  jobDescription: {
    type: String,
    trim: true,
    minLength: 10,
    maxLength: 2000
  },
  interviewType: {
    type: String,
    enum: ['System Design Interview', 'Technical Interview', 'Behavioral Interview', 'Coding Interview', 'HR Interview'],
    required: true
  },
  duration: {
    type: Number,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'started', 'completed', 'canceled'],
    default: 'pending'
  },
  questions: [{
    questionText: {
      type: String,
      required: true
    },
    topic: String,
    difficulty: String,
  }],
  currentQuestionIndex: {
    type: Number,
    default: 0
  },
  interviewHistory: [{
    speaker: {
      type: String,
      enum: ['user', 'ai'],
      required: true
    },
    message: {
      type: String,
      required: true, // Keep this required but we'll handle validation better
      minLength: 1 // Ensure message is not empty
    },
    feedback: {
    type: String, // Or could be an object/array for structured feedback
  },
  score: {
    type: Number, // Overall score (e.g., out of 100)
    min: 0,
    max: 100,
  },
  evaluationDetails: { // Optional: for more granular, structured evaluation
    type: Schema.Types.Mixed, // Stores a flexible object (e.g., { clarity: 80, technical: 75, communication: 90 })
  },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  feedback: {
    type: String
  },
  score: {
    type: Number
  }
}, {
  timestamps: true
});

// Add a pre-save middleware to filter out empty messages
interviewSchema.pre('save', function(next) {
  if (this.interviewHistory && Array.isArray(this.interviewHistory)) {
    this.interviewHistory = this.interviewHistory.filter(entry => 
      entry.message && entry.message.trim().length > 0
    );
  }
  next();
});

const Interview = mongoose.model("interview", interviewSchema);
module.exports = Interview;