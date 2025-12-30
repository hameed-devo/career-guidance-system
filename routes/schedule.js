const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');

// Add a new daily schedule item
router.post('/:id/schedule', async (req, res) => {
  try {
    const { date, topic, learningResourceLink, practiceProblemLinks } = req.body;
    const newScheduleItem = {
      date: new Date(date),
      topic,
      learningResourceLink,
      practiceProblemLinks: practiceProblemLinks || [],
      status: 'pending'
    };
    
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { $push: { dailySchedule: newScheduleItem } },
      { new: true, runValidators: true }
    );
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(newScheduleItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update schedule item status
router.put('/:id/schedule/:scheduleId', async (req, res) => {
  try {
    const { status } = req.body;
    const profile = await Profile.findById(req.params.id);
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    // Find the schedule item and update its status
    const scheduleItem = profile.dailySchedule.id(req.params.scheduleId);
    if (!scheduleItem) {
      return res.status(404).json({ message: 'Schedule item not found' });
    }
    
    scheduleItem.status = status;
    if (status === 'completed') {
      scheduleItem.completedDate = new Date();
    }
    
    // Update task counts
    const completedCount = profile.dailySchedule.filter(item => item.status === 'completed').length;
    const pendingCount = profile.dailySchedule.filter(item => item.status === 'pending').length;
    profile.completedTasksCount = completedCount;
    profile.pendingTasksCount = pendingCount;
    
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get daily schedule for a profile
router.get('/:id/schedule', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile.dailySchedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new assignment
router.post('/:id/assignments', async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;
    const newAssignment = {
      title,
      description,
      assignedDate: new Date(),
      dueDate: new Date(dueDate),
      status: 'pending'
    };
    
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { $push: { assignments: newAssignment } },
      { new: true, runValidators: true }
    );
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(newAssignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update assignment status
router.put('/:id/assignments/:assignmentId', async (req, res) => {
  try {
    const { status, proofSubmission } = req.body;
    const profile = await Profile.findOne({ _id: req.params.id, 'assignments._id': req.params.assignmentId });
    
    if (!profile) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Find the assignment and update its status
    const assignment = profile.assignments.id(req.params.assignmentId);
    
    if (status) {
      assignment.status = status;
    }
    
    if (proofSubmission) {
      assignment.proofSubmission = {
        ...assignment.proofSubmission,
        ...proofSubmission,
        submittedDate: new Date()
      };
    }
    
    if (status === 'completed') {
      assignment.completedDate = new Date();
    }
    
    await profile.save();
    res.json(assignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get assignments for a profile
router.get('/:id/assignments', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile.assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;