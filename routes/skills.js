const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');

// Update DSA topics
router.put('/:id/dsa', async (req, res) => {
  try {
    const { dsaTopics } = req.body;
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { dsaTopics },
      { new: true, runValidators: true }
    );
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update problems solved count
router.put('/:id/problems-solved', async (req, res) => {
  try {
    const { problemsSolved } = req.body;
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { problemsSolved },
      { new: true, runValidators: true }
    );
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update core subjects status
router.put('/:id/core-subjects', async (req, res) => {
  try {
    const { coreSubjects } = req.body;
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { coreSubjects },
      { new: true, runValidators: true }
    );
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update coding profiles
router.put('/:id/coding-profiles', async (req, res) => {
  try {
    const { codingProfiles } = req.body;
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { codingProfiles },
      { new: true, runValidators: true }
    );
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update readiness score
router.put('/:id/readiness-score', async (req, res) => {
  try {
    const { readinessScore } = req.body;
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { 
        readinessScore,
        $push: { 
          progressHistory: { 
            date: new Date(), 
            score: readinessScore,
            notes: `Readiness score updated to ${readinessScore}`
          } 
        }
      },
      { new: true, runValidators: true }
    );
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get progress summary for a profile
router.get('/:id/progress', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    // Calculate progress metrics
    const dsaProgress = profile.dsaTopics.filter(topic => topic.covered).length;
    const totalDsaTopics = profile.dsaTopics.length;
    
    const coreSubjects = Object.keys(profile.coreSubjects);
    const completedCoreSubjects = coreSubjects.filter(subject => 
      profile.coreSubjects[subject].status === 'completed'
    ).length;
    
    const completedTasks = profile.completedTasksCount;
    const pendingTasks = profile.pendingTasksCount;
    
    const progressSummary = {
      readinessScore: profile.readinessScore,
      dsaProgress: {
        covered: dsaProgress,
        total: totalDsaTopics,
        percentage: totalDsaTopics > 0 ? Math.round((dsaProgress / totalDsaTopics) * 100) : 0
      },
      coreSubjectsProgress: {
        completed: completedCoreSubjects,
        total: coreSubjects.length,
        percentage: coreSubjects.length > 0 ? Math.round((completedCoreSubjects / coreSubjects.length) * 100) : 0
      },
      completedTasks,
      pendingTasks,
      lastUpdated: profile.updatedAt
    };
    
    res.json(progressSummary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;