const mongoose = require('mongoose');

const ModuleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  order: {
    type: Number,
    default: 0
  },
  lessons: [{
    title: {
      type: String,
      required: true
    },
    description: String,
    videoUrl: String,
    duration: Number, // in minutes
    order: {
      type: Number,
      default: 0
    },
    resources: [{
      title: String,
      type: {
        type: String,
        enum: ['pdf', 'video', 'link', 'document']
      },
      url: String
    }]
  }]
});

const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a course title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  instructor: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: [
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10 SSC',
    'Class 11',
    'Class 12 HSC',
    
  ]
  },
  // Class level for students (6-12)
  targetClass: {
    type: [Number],
    enum: [6, 7, 8, 9, 10, 11, 12],
    default: []
  },
  // Board exam categories
  boardCategory: {
    type: String,
    enum: ['SSC', 'HSC', 'None'],
    default: 'None'
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  thumbnail: {
    type: String,
    default: 'default-course.jpg'
  },
  modules: [ModuleSchema],
  price: {
    type: Number,
    default: 0
  },
  isFree: {
    type: Boolean,
    default: true
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  tags: [String],
  requirements: [String],
  learningOutcomes: [String],
  language: {
    type: String,
    default: 'English'
  },
  totalDuration: {
    type: Number,
    default: 0
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
CourseSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Course', CourseSchema);
