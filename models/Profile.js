const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  // Student Onboarding Information
  yearOfStudy: {
    type: String,
    required: true
  },
  branch: {
    type: String,
    required: true
  },
  collegePlacementBackground: {
    type: String,
    enum: ['good', 'average', 'none'],
    required: true
  },
  placementFocus: {
    type: String,
    enum: ['on-campus', 'off-campus'],
    required: true
  },
  careerGoal: {
    type: String,
    required: true
  },
  targetCompanies: [{
    type: String
  }],
  expectedSalaryRange: {
    type: String
  },
  targetPreparationDeadline: {
    type: String
  },
  dailyAvailablePreparationTime: {
    type: Number // in hours
  },

  // Skill & Progress Assessment
  dsaTopics: [{
    topic: String,
    covered: {
      type: Boolean,
      default: false
    },
    dateCovered: Date
  }],
  problemsSolved: {
    type: Number,
    default: 0
  },
  coreSubjects: {
    os: {
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed'],
        default: 'not-started'
      },
      dateCompleted: Date
    },
    dbms: {
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed'],
        default: 'not-started'
      },
      dateCompleted: Date
    },
    cn: {
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed'],
        default: 'not-started'
      },
      dateCompleted: Date
    },
    oop: {
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed'],
        default: 'not-started'
      },
      dateCompleted: Date
    }
  },
  codingProfiles: {
    leetcode: {
      username: String,
      status: {
        type: String,
        enum: ['not-created', 'created'],
        default: 'not-created'
      }
    },
    geeksforgeeks: {
      username: String,
      status: {
        type: String,
        enum: ['not-created', 'created'],
        default: 'not-created'
      }
    },
    github: {
      username: String,
      status: {
        type: String,
        enum: ['not-created', 'created'],
        default: 'not-created'
      }
    },
    linkedin: {
      username: String,
      status: {
        type: String,
        enum: ['not-created', 'created'],
        default: 'not-created'
      }
    }
  },

  // Personalized Career Roadmap
  roadmap: {
    prioritySubjects: [String],
    startDate: Date,
    endDate: Date,
    steps: [{
      title: String,
      description: String,
      startDate: Date,
      endDate: Date,
      completed: {
        type: Boolean,
        default: false
      },
      completedDate: Date
    }]
  },

  // Daily Study Schedule
  dailySchedule: [{
    date: Date,
    topic: String,
    subtopics: [String],
    learningResourceLink: String,
    practiceProblemLinks: [String],
    timeAllocation: {
      learning: Number, // in minutes
      practice: Number  // in minutes
    },
    taskPriority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    type: {
      type: String,
      enum: ['dsa', 'core-subject', 'project', 'final-prep', 'assignment'],
      default: 'dsa'
    },
    projectId: Number, // For project-related tasks
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending'
    },
    completedDate: Date
  }],

  // Assignments & Proof Submission
  assignments: [{
    title: String,
    description: String,
    assignedDate: {
      type: Date,
      default: Date.now
    },
    dueDate: Date,
    status: {
      type: String,
      enum: ['pending', 'submitted', 'completed'],
      default: 'pending'
    },
    proofSubmission: {
      imageUrl: String,
      submittedDate: Date
    },
    completedDate: Date
  }],

  // Project Guidance
  projects: [{
    title: String,
    techStack: [String],
    githubRepoLink: String,
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed'],
      default: 'not-started'
    },
    startDate: Date,
    endDate: Date,
    steps: [{
      title: String,
      description: String,
      completed: {
        type: Boolean,
        default: false
      },
      completedDate: Date
    }]
  }],

  // Progress Tracking
  readinessScore: {
    type: Number,
    default: 0, // 0-100
    min: 0,
    max: 100
  },
  completedTasksCount: {
    type: Number,
    default: 0
  },
  pendingTasksCount: {
    type: Number,
    default: 0
  },
  progressHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    score: Number,
    notes: String
  }],

  // Internship & Job Application Guidance
  applicationPlatforms: [{
    name: String,
    link: String,
    type: {
      type: String,
      enum: ['internship', 'job', 'both']
    },
    priority: Number // 1-5 scale
  }],
  applicationsSubmitted: [{
    platform: String,
    position: String,
    company: String,
    appliedDate: Date,
    status: {
      type: String,
      enum: ['applied', 'interview', 'rejected', 'accepted']
    },
    notes: String
  }]
}, {
  timestamps: true // Adds createdAt and updatedAt fields
});

module.exports = mongoose.model('Profile', profileSchema);