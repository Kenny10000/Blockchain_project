const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true 
  },
  description: { 
    type: String, 
    required: true, 
    trim: true 
  },
  client: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['Open', 'In Progress', 'Completed', 'Cancelled'], 
    default: 'Open' 
  },
  budget: { 
    type: Number, 
    required: false 
  },
  category: { 
    type: String, 
    required: false 
  },
  skills: [{ 
    type: String 
  }],
  deadline: { 
    type: Date, 
    required: false 
  },
  applications: [{
    freelancer: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    },
    message: { 
      type: String 
    },
    appliedAt: { 
      type: Date, 
      default: Date.now 
    },
    status: { 
      type: String, 
      enum: ['Pending', 'Chat', 'Accepted', 'Rejected'], 
      default: 'Pending' 
    }
  }],
  assignedFreelancer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }
}, { 
  timestamps: true 
});

// Index for better query performance
JobSchema.index({ client: 1, status: 1 });
JobSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Job', JobSchema);
