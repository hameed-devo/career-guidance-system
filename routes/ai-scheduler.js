const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');

// Utility: get number of whole days between two Date objects (end exclusive)
function getDaysBetween(startDate, endDate) {
  var oneDayMs = 24 * 60 * 60 * 1000;
  var diffMs = endDate.getTime() - startDate.getTime();
  return Math.max(0, Math.floor(diffMs / oneDayMs));
}

// Basic DSA topics list
function getDefaultDsaTopics() {
  return [
    'Arrays',
    'Strings',
    'Linked List',
    'Stack',
    'Queue',
    'Trees',
    'Graphs',
    'Recursion',
    'Dynamic Programming',
    'Greedy',
    'Sliding Window',
    'Binary Search'
  ];
}

// Basic core-CS subjects list
function getCoreSubjectsList() {
  return ['OS', 'DBMS', 'CN', 'OOP'];
}

// Very simple resource mapping
function getTopicResource(topic) {
  if (topic === 'Arrays') return 'https://www.geeksforgeeks.org/array-data-structure/';
  if (topic === 'Strings') return 'https://www.geeksforgeeks.org/string-data-structure/';
  if (topic === 'Linked List') return 'https://www.geeksforgeeks.org/data-structures/linked-list/';
  if (topic === 'Trees') return 'https://www.geeksforgeeks.org/binary-tree-data-structure/';
  if (topic === 'Graphs') return 'https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/';
  return 'https://www.geeksforgeeks.org/';
}

// Simple phase label generator
function getPhaseLabel(phaseName, detail) {
  var label = phaseName;
  if (detail) {
    label = phaseName + ' - ' + detail;
  }
  return label;
}

// Simple schedule generator using only basic JS constructs
function generateSchedule(profile) {
  var schedule = [];

  // Dates
  var today = new Date();
  today.setHours(0, 0, 0, 0);

  var endDate;
  if (profile.targetPreparationDeadline) {
    endDate = new Date(profile.targetPreparationDeadline);
  } else {
    endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 6);
  }
  endDate.setHours(0, 0, 0, 0);

  var totalDays = getDaysBetween(today, endDate);
  if (totalDays <= 0) {
    totalDays = 90;
  }
  if (totalDays > 365) {
    totalDays = 365;
  }

  var dailyHours = profile.dailyAvailablePreparationTime || 3;
  if (dailyHours < 1) {
    dailyHours = 1;
  }
  if (dailyHours > 16) {
    dailyHours = 16;
  }

  // Phases: DSA (40%), Core (25%), Projects (20%), Final (15%)
  var dsaDays = Math.floor(totalDays * 0.4);
  var coreDays = Math.floor(totalDays * 0.25);
  var projectDays = Math.floor(totalDays * 0.2);
  var finalDays = totalDays - dsaDays - coreDays - projectDays;
  if (dsaDays < 1) dsaDays = 1;
  if (finalDays < 3) finalDays = 3;

  var currentDate = new Date(today.getTime());
  var dayIndex = 0;

  // Phase 1: DSA
  var dsaTopics = getDefaultDsaTopics();
  var dsaTopicsCount = dsaTopics.length;
  var i;
  for (i = 0; i < dsaDays; i++) {
    var topicIndex = i % dsaTopicsCount;
    var topic = dsaTopics[topicIndex];
    var label = getPhaseLabel('DSA', topic);

    var dateForDay = new Date(currentDate.getTime());
    dateForDay.setDate(today.getDate() + dayIndex);

    var problems = [
      topic + ' Problem 1',
      topic + ' Problem 2'
    ];

    schedule.push({
      dayNumber: dayIndex + 1,
      date: dateForDay,
      phase: 'DSA',
      topic: label,
      subtopics: [topic],
      learningResource: getTopicResource(topic),
      practiceProblems: problems,
      recommendedHours: dailyHours
    });

    dayIndex = dayIndex + 1;
  }

  // Phase 2: Core CS
  var coreSubjects = getCoreSubjectsList();
  var coreCount = coreSubjects.length;
  var j;
  for (j = 0; j < coreDays; j++) {
    var subjectIndex = j % coreCount;
    var subject = coreSubjects[subjectIndex];
    var labelCore = getPhaseLabel('Core CS', subject);

    var coreDate = new Date(currentDate.getTime());
    coreDate.setDate(today.getDate() + dayIndex);

    schedule.push({
      dayNumber: dayIndex + 1,
      date: coreDate,
      phase: 'Core',
      topic: labelCore,
      subtopics: [subject + ' basics', subject + ' important concepts'],
      learningResource: 'https://www.geeksforgeeks.org/',
      practiceProblems: [],
      recommendedHours: dailyHours
    });

    dayIndex = dayIndex + 1;
  }

  // Phase 3: Projects
  var projectRole = profile.careerGoal || '';
  var projectTitle;
  if (projectRole.toLowerCase().indexOf('full stack') !== -1) {
    projectTitle = 'Full Stack MERN Project';
  } else if (projectRole.toLowerCase().indexOf('data') !== -1) {
    projectTitle = 'Data Analysis Dashboard';
  } else if (projectRole.toLowerCase().indexOf('backend') !== -1) {
    projectTitle = 'Scalable Backend API';
  } else {
    projectTitle = 'Portfolio / Capstone Project';
  }

  var k;
  for (k = 0; k < projectDays; k++) {
    var projectPhase;
    if (k < projectDays * 0.25) {
      projectPhase = 'Design';
    } else if (k < projectDays * 0.6) {
      projectPhase = 'Build';
    } else if (k < projectDays * 0.8) {
      projectPhase = 'Test';
    } else {
      projectPhase = 'Deploy';
    }

    var projectLabel = getPhaseLabel('Project', projectTitle + ' (' + projectPhase + ')');

    var projectDate = new Date(currentDate.getTime());
    projectDate.setDate(today.getDate() + dayIndex);

    schedule.push({
      dayNumber: dayIndex + 1,
      date: projectDate,
      phase: 'Project',
      topic: projectLabel,
      subtopics: [projectPhase + ' tasks'],
      learningResource: 'https://github.com/',
      practiceProblems: [],
      recommendedHours: dailyHours
    });

    dayIndex = dayIndex + 1;
  }

  // Phase 4: Final readiness (resume, mock, revision)
  var finalTasks = [
    'Resume Review',
    'Mock Interviews',
    'DSA Revision',
    'Core Subjects Revision',
    'Apply to Companies',
    'GitHub Cleanup',
    'LinkedIn Optimization'
  ];
  var finalTaskCount = finalTasks.length;
  var f;
  for (f = 0; f < finalDays; f++) {
    var taskIndex = f % finalTaskCount;
    var finalTask = finalTasks[taskIndex];
    var finalLabel = getPhaseLabel('Final Prep', finalTask);

    var finalDate = new Date(currentDate.getTime());
    finalDate.setDate(today.getDate() + dayIndex);

    schedule.push({
      dayNumber: dayIndex + 1,
      date: finalDate,
      phase: 'Final',
      topic: finalLabel,
      subtopics: [finalTask],
      learningResource: 'https://www.interviewbit.com/',
      practiceProblems: [],
      recommendedHours: dailyHours
    });

    dayIndex = dayIndex + 1;
  }

  return schedule;
}

// Route: generate schedule for a profile
router.post('/:id/generate-schedule', async function (req, res) {
  try {
    var profileId = req.params.id;
    var profile = await Profile.findById(profileId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // Generate schedule based on profile data
    var schedule = generateSchedule(profile);

    // Persist schedule in profile (dailySchedule)
    profile.dailySchedule = [];
    var i;
    for (i = 0; i < schedule.length; i++) {
      profile.dailySchedule.push({
        date: schedule[i].date,
        topic: schedule[i].topic,
        subtopics: schedule[i].subtopics,
        learningResourceLink: schedule[i].learningResource,
        practiceProblemLinks: schedule[i].practiceProblems,
        timeAllocation: {
          learning: Math.floor(schedule[i].recommendedHours * 0.5 * 60),
          practice: Math.floor(schedule[i].recommendedHours * 0.5 * 60)
        },
        taskPriority: 'medium',
        type: 'dsa',
        projectId: null,
        status: 'pending',
        completedDate: null
      });
    }

    await profile.save();

    return res.status(200).json({
      success: true,
      schedule: schedule
    });
  } catch (error) {
    console.error('Error generating schedule:', error);
    return res.status(500).json({
      success: false,
      message: 'Schedule generation failed'
    });
  }
});

module.exports = router;


