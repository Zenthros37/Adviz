const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  brandId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Brand ID is required']
  },
  brandName: {
    type: String,
    required: [true, 'Brand name is required'],
    trim: true,
    maxlength: [100, 'Brand name cannot exceed 100 characters']
  },
  title: {
    type: String,
    required: [true, 'Campaign title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  platform: {
    type: String,
    required: [true, 'Platform is required'],
    enum: ['Instagram', 'YouTube', 'TikTok', 'Twitter', 'Facebook', 'LinkedIn', 'Other'],
    default: 'Instagram'
  },
  rewardRate: {
    type: Number,
    required: [true, 'Reward rate is required'],
    min: [1, 'Reward rate must be at least ₹1 per 1000 views']
  },
  budget: {
    type: Number,
    required: [true, 'Budget is required'],
    min: [1000, 'Minimum budget is ₹1000']
  },
  budgetUsed: {
    type: Number,
    default: 0,
    min: [0, 'Budget used cannot be negative']
  },
  verifiedViews: {
    type: Number,
    default: 0,
    min: [0, 'Verified views cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Technology', 'Fashion', 'Food', 'Travel', 'Health', 'Education', 'Entertainment', 'Sports', 'Lifestyle', 'Other'],
    default: 'Lifestyle'
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    default: Date.now
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(value) {
        return value > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  status: {
    type: String,
    enum: ['live', 'paused', 'completed', 'draft'],
    default: 'live'
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  requirements: {
    type: String,
    maxlength: [500, 'Requirements cannot exceed 500 characters'],
    default: ''
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  maxParticipants: {
    type: Number,
    default: 100,
    min: [1, 'Maximum participants must be at least 1']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  isActive: {
    type: Boolean,
    default: true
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

// Update updatedAt field
campaignSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for budget remaining
campaignSchema.virtual('budgetRemaining').get(function() {
  return this.budget - this.budgetUsed;
});

// Virtual for ROI calculation
campaignSchema.virtual('roi').get(function() {
  if (this.budgetUsed === 0) return 0;
  return ((this.verifiedViews / 1000) * this.rewardRate) / this.budgetUsed * 100;
});

// Index for better query performance
campaignSchema.index({ status: 1, isActive: 1 });
campaignSchema.index({ brandId: 1 });
campaignSchema.index({ category: 1 });
campaignSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Campaign', campaignSchema);

