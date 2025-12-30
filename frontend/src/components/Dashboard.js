import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ profile, onBackToOnboarding }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchDashboardData();
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch the latest profile data
      const response = await axios.get(`http://localhost:5000/api/profiles/${profile._id}`);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (!dashboardData) {
    return <div className="dashboard-error">Error loading dashboard data</div>;
  }

  const generateRoadmap = async () => {
    try {
      const response = await axios.post(`http://localhost:5000/api/projects/${profile._id}/generate-roadmap`);
      // Update dashboard data with new roadmap
      setDashboardData(prev => ({
        ...prev,
        roadmap: response.data
      }));
      alert('Roadmap generated successfully!');
    } catch (error) {
      console.error('Error generating roadmap:', error);
      alert('Error generating roadmap');
    }
  };

  const updateReadinessScore = async (newScore) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/skills/${profile._id}/readiness-score`, {
        readinessScore: newScore
      });
      setDashboardData(response.data);
      alert('Readiness score updated!');
    } catch (error) {
      console.error('Error updating readiness score:', error);
      alert('Error updating readiness score');
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Welcome, {dashboardData.branch} Student!</h1>
        <button onClick={onBackToOnboarding} className="back-button">Back to Onboarding</button>
      </header>

      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'overview' ? 'active' : ''} 
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={activeTab === 'skills' ? 'active' : ''} 
          onClick={() => setActiveTab('skills')}
        >
          Skills Assessment
        </button>
        <button 
          className={activeTab === 'roadmap' ? 'active' : ''} 
          onClick={() => setActiveTab('roadmap')}
        >
          Career Roadmap
        </button>
        <button 
          className={activeTab === 'schedule' ? 'active' : ''} 
          onClick={() => setActiveTab('schedule')}
        >
          Study Schedule
        </button>
        <button 
          className={activeTab === 'projects' ? 'active' : ''} 
          onClick={() => setActiveTab('projects')}
        >
          Projects
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="dashboard-section">
            <h2>Profile Overview</h2>
            <div className="profile-summary">
              <div className="summary-card">
                <h3>Readiness Score</h3>
                <div className="readiness-score">
                  <span className="score">{dashboardData.readinessScore}%</span>
                  <div className="score-bar">
                    <div 
                      className="score-fill" 
                      style={{ width: `${dashboardData.readinessScore}%` }}
                    ></div>
                  </div>
                </div>
                <div className="score-controls">
                  <input 
                    type="number" 
                    min="0" 
                    max="100" 
                    placeholder="Update score"
                    onChange={(e) => updateReadinessScore(parseInt(e.target.value))}
                  />
                  <button onClick={() => updateReadinessScore(0)}>Reset</button>
                </div>
              </div>

              <div className="summary-card">
                <h3>Progress Summary</h3>
                <p><strong>DSA Topics Covered:</strong> {dashboardData.dsaTopics.filter(t => t.covered).length} / {dashboardData.dsaTopics.length}</p>
                <p><strong>Problems Solved:</strong> {dashboardData.problemsSolved}</p>
                <p><strong>Completed Tasks:</strong> {dashboardData.completedTasksCount}</p>
                <p><strong>Pending Tasks:</strong> {dashboardData.pendingTasksCount}</p>
              </div>

              <div className="summary-card">
                <h3>Career Goal</h3>
                <p><strong>{dashboardData.careerGoal}</strong></p>
                <p><strong>Target:</strong> {dashboardData.targetPreparationDeadline}</p>
                <p><strong>Daily Time:</strong> {dashboardData.dailyAvailablePreparationTime} hours</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="dashboard-section">
            <h2>Skills Assessment</h2>
            
            <div className="skills-section">
              <h3>DSA Topics</h3>
              <div className="skills-list">
                {dashboardData.dsaTopics.map((topic, index) => (
                  <div key={index} className="skill-item">
                    <span>{topic.topic}</span>
                    <span className={`status ${topic.covered ? 'covered' : 'pending'}`}>
                      {topic.covered ? 'Covered' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="skills-section">
              <h3>Core Subjects</h3>
              <div className="subjects-grid">
                {Object.entries(dashboardData.coreSubjects).map(([subject, details]) => (
                  <div key={subject} className="subject-card">
                    <h4>{subject.toUpperCase()}</h4>
                    <p className={`status ${details.status}`}>
                      Status: {details.status}
                    </p>
                    {details.dateCompleted && (
                      <p>Completed on: {new Date(details.dateCompleted).toLocaleDateString()}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="skills-section">
              <h3>Coding Profiles</h3>
              <div className="profiles-grid">
                {Object.entries(dashboardData.codingProfiles).map(([platform, details]) => (
                  <div key={platform} className="profile-card">
                    <h4>{platform.charAt(0).toUpperCase() + platform.slice(1)}</h4>
                    <p>Username: {details.username || 'Not set'}</p>
                    <p className={`status ${details.status}`}>
                      Status: {details.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'roadmap' && (
          <div className="dashboard-section">
            <h2>Career Roadmap</h2>
            {!dashboardData.roadmap ? (
              <div className="roadmap-prompt">
                <p>You haven't generated your personalized career roadmap yet.</p>
                <button onClick={generateRoadmap} className="generate-roadmap-btn">
                  Generate My Roadmap
                </button>
              </div>
            ) : (
              <div className="roadmap-content">
                <div className="roadmap-priority">
                  <h3>Priority Subjects</h3>
                  <ul>
                    {dashboardData.roadmap.prioritySubjects.map((subject, index) => (
                      <li key={index}>{subject}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="roadmap-steps">
                  <h3>Roadmap Steps</h3>
                  <div className="steps-list">
                    {dashboardData.roadmap.steps.map((step, index) => (
                      <div key={index} className="step-item">
                        <h4>{step.title}</h4>
                        <p>{step.description}</p>
                        <p><strong>Duration:</strong> {new Date(step.startDate).toLocaleDateString()} - {new Date(step.endDate).toLocaleDateString()}</p>
                        <p className={`status ${step.completed ? 'completed' : 'pending'}`}>
                          Status: {step.completed ? 'Completed' : 'Pending'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="dashboard-section">
            <h2>Daily Study Schedule</h2>
            <div className="schedule-content">
              <h3>Upcoming Tasks</h3>
              {dashboardData.dailySchedule && dashboardData.dailySchedule.length > 0 ? (
                <div className="schedule-list">
                  {dashboardData.dailySchedule
                    .filter(item => item.status !== 'completed')
                    .map((item, index) => (
                      <div key={index} className="schedule-item">
                        <h4>{item.topic}</h4>
                        <p>Date: {item.date ? new Date(item.date).toLocaleDateString() : 'Not scheduled'}</p>
                        <p>Resource: <a href={item.learningResourceLink} target="_blank" rel="noopener noreferrer">Link</a></p>
                        <p className={`status ${item.status}`}>
                          Status: {item.status}
                        </p>
                      </div>
                    ))}
                </div>
              ) : (
                <p>No schedule items yet.</p>
              )}
              
              <h3>Completed Tasks</h3>
              {dashboardData.dailySchedule && dashboardData.dailySchedule.length > 0 ? (
                <div className="schedule-list">
                  {dashboardData.dailySchedule
                    .filter(item => item.status === 'completed')
                    .map((item, index) => (
                      <div key={index} className="schedule-item completed">
                        <h4>{item.topic}</h4>
                        <p>Date: {item.date ? new Date(item.date).toLocaleDateString() : 'Not scheduled'}</p>
                        <p>Completed on: {item.completedDate ? new Date(item.completedDate).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    ))}
                </div>
              ) : (
                <p>No completed tasks yet.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="dashboard-section">
            <h2>Projects</h2>
            <div className="projects-content">
              {dashboardData.projects && dashboardData.projects.length > 0 ? (
                <div className="projects-list">
                  {dashboardData.projects.map((project, index) => (
                    <div key={index} className="project-item">
                      <h3>{project.title}</h3>
                      <p><strong>Tech Stack:</strong> {project.techStack.join(', ')}</p>
                      <p><strong>Status:</strong> <span className={`status ${project.status}`}>{project.status}</span></p>
                      <p><strong>GitHub:</strong> {project.githubRepoLink ? (
                        <a href={project.githubRepoLink} target="_blank" rel="noopener noreferrer">Repository</a>
                      ) : 'Not provided'}</p>
                      
                      <h4>Project Steps:</h4>
                      <ul className="project-steps">
                        {project.steps.map((step, stepIndex) => (
                          <li key={stepIndex} className={step.completed ? 'completed' : ''}>
                            {step.title} - {step.completed ? 'Completed' : 'Pending'}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No projects added yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;