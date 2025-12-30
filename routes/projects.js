const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');

// Generate personalized roadmap based on profile
router.post('/:id/generate-roadmap', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    // Generate roadmap based on career goal and current status
    const { careerGoal, yearOfStudy, branch } = profile;
    
    // Basic roadmap generation logic
    let prioritySubjects = [];
    let roadmapSteps = [];
    
    // Determine priority subjects based on career goal
    switch(careerGoal.toLowerCase()) {
      case 'product company':
      case 'full-stack developer':
        prioritySubjects = ['DSA', 'System Design', 'React/JavaScript', 'Node.js', 'Database'];
        roadmapSteps = [
          { title: 'Learn DSA Fundamentals', description: 'Focus on arrays, strings, linked lists, trees', startDate: new Date(), endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
          { title: 'Master Frontend Technologies', description: 'React, HTML, CSS, JavaScript', startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
          { title: 'Backend Development', description: 'Node.js, Express, Database integration', startDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
          { title: 'System Design Basics', description: 'Learn about scalability, databases, caching', startDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000) }
        ];
        break;
      case 'data analyst':
        prioritySubjects = ['Statistics', 'Python', 'SQL', 'Excel', 'Data Visualization'];
        roadmapSteps = [
          { title: 'Statistics Fundamentals', description: 'Probability, distributions, hypothesis testing', startDate: new Date(), endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
          { title: 'Python for Data Analysis', description: 'Pandas, NumPy, Matplotlib', startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
          { title: 'SQL and Database', description: 'Querying, optimization, database design', startDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
          { title: 'Data Visualization', description: 'Tableau, Power BI, advanced Matplotlib', startDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000) }
        ];
        break;
      default:
        prioritySubjects = ['DSA', 'Core CS Subjects', 'Projects', 'Interview Prep'];
        roadmapSteps = [
          { title: 'Core CS Subjects', description: 'OS, DBMS, CN, OOP concepts', startDate: new Date(), endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000) },
          { title: 'DSA Practice', description: 'Solve 200+ problems on various topics', startDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
          { title: 'Project Development', description: 'Build 2-3 projects based on career goal', startDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 135 * 24 * 60 * 60 * 1000) },
          { title: 'Interview Preparation', description: 'Mock interviews, resume, soft skills', startDate: new Date(Date.now() + 135 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000) }
        ];
    }
    
    // Update profile with generated roadmap
    profile.roadmap = {
      prioritySubjects,
      startDate: new Date(),
      endDate: roadmapSteps[roadmapSteps.length - 1].endDate,
      steps: roadmapSteps
    };
    
    await profile.save();
    res.json(profile.roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new project
router.post('/:id/projects', async (req, res) => {
  try {
    const { title, techStack, githubRepoLink } = req.body;
    const newProject = {
      title,
      techStack: techStack || [],
      githubRepoLink,
      status: 'not-started',
      startDate: new Date(),
      steps: [] // Will be populated based on project type
    };
    
    // Generate project steps based on project type and career goal
    const profile = await Profile.findById(req.params.id);
    if (profile) {
      // Generate steps based on career goal
      switch(profile.careerGoal.toLowerCase()) {
        case 'full-stack developer':
          newProject.steps = [
            { title: 'Project Planning', description: 'Define requirements and tech stack', completed: false },
            { title: 'Frontend Development', description: 'Build user interface components', completed: false },
            { title: 'Backend Development', description: 'API development and database design', completed: false },
            { title: 'Integration & Testing', description: 'Connect frontend and backend, test functionality', completed: false },
            { title: 'Deployment', description: 'Deploy to cloud platform', completed: false }
          ];
          break;
        case 'data analyst':
          newProject.steps = [
            { title: 'Data Collection', description: 'Gather and clean required data', completed: false },
            { title: 'Data Analysis', description: 'Perform statistical analysis', completed: false },
            { title: 'Visualization', description: 'Create charts and dashboards', completed: false },
            { title: 'Report Generation', description: 'Document findings and insights', completed: false }
          ];
          break;
        default:
          newProject.steps = [
            { title: 'Project Planning', description: 'Define scope and requirements', completed: false },
            { title: 'Implementation', description: 'Develop core functionality', completed: false },
            { title: 'Testing', description: 'Test for bugs and performance', completed: false },
            { title: 'Documentation', description: 'Write documentation and user guides', completed: false }
          ];
      }
    }
    
    const updatedProfile = await Profile.findByIdAndUpdate(
      req.params.id,
      { $push: { projects: newProject } },
      { new: true, runValidators: true }
    );
    
    if (!updatedProfile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(newProject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update project status
router.put('/:id/projects/:projectId', async (req, res) => {
  try {
    const { status, stepUpdates } = req.body;
    const profile = await Profile.findOne({ _id: req.params.id, 'projects._id': req.params.projectId });
    
    if (!profile) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const project = profile.projects.id(req.params.projectId);
    
    if (status) {
      project.status = status;
      if (status === 'in-progress' && !project.startDate) {
        project.startDate = new Date();
      } else if (status === 'completed' && !project.endDate) {
        project.endDate = new Date();
      }
    }
    
    // Update steps if provided
    if (stepUpdates && Array.isArray(stepUpdates)) {
      stepUpdates.forEach(update => {
        const step = project.steps.id(update.stepId);
        if (step) {
          if (update.completed !== undefined) {
            step.completed = update.completed;
            if (update.completed) {
              step.completedDate = new Date();
            }
          }
          if (update.description) {
            step.description = update.description;
          }
        }
      });
    }
    
    await profile.save();
    res.json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get projects for a profile
router.get('/:id/projects', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile.projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get roadmap for a profile
router.get('/:id/roadmap', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile.roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;