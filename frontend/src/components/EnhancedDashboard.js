import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EnhancedDashboard.css';

const EnhancedDashboard = ({ profile, onBackToOnboarding }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [showTaskCompletion, setShowTaskCompletion] = useState(false);
  const [activeScheduleFilter, setActiveScheduleFilter] = useState('all');
  const [generatingSchedule, setGeneratingSchedule] = useState(false);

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
    return <div className="dashboard-loading">Loading dashboard... 🔄</div>;
  }

  if (!dashboardData) {
    return <div className="dashboard-error">Error loading dashboard data ❌</div>;
  }

  const generateRoadmap = async () => {
    try {
      const response = await axios.post(`http://localhost:5000/api/projects/${profile._id}/generate-roadmap`);
      // Update dashboard data with new roadmap
      setDashboardData(prev => ({
        ...prev,
        roadmap: response.data
      }));
      alert('Roadmap generated successfully! 🗺️');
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
      setShowTaskCompletion(true);
      setTimeout(() => setShowTaskCompletion(false), 2000);
    } catch (error) {
      console.error('Error updating readiness score:', error);
      alert('Error updating readiness score');
    }
  };

  const generateAISchedule = async () => {
    if (generatingSchedule) return; // Prevent multiple clicks
    
    try {
      setGeneratingSchedule(true);
      const response = await axios.post(`http://localhost:5000/api/ai-scheduler/${profile._id}/generate-schedule`);
      await fetchDashboardData(); // Refresh dashboard data
      alert('AI Schedule generated successfully! 🚀');
      setActiveTab('schedule'); // Switch to schedule tab
    } catch (error) {
      console.error('Error generating AI schedule:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error generating schedule. Please ensure your profile is complete and try again.';
      alert(errorMessage);
    } finally {
      setGeneratingSchedule(false);
    }
  };

  const updateScheduleStatus = async (scheduleId, status) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/schedule/${profile._id}/schedule/${scheduleId}`, {
        status
      });
      setDashboardData(response.data);
      setShowTaskCompletion(true);
      setTimeout(() => setShowTaskCompletion(false), 2000);
    } catch (error) {
      console.error('Error updating schedule status:', error);
      alert('Error updating schedule status');
    }
  };

  const getFilteredSchedule = () => {
    if (!dashboardData.dailySchedule) return [];
    
    let filtered = [...dashboardData.dailySchedule];
    
    if (activeScheduleFilter === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      filtered = filtered.filter(item => {
        const itemDate = new Date(item.date);
        itemDate.setHours(0, 0, 0, 0);
        return itemDate.getTime() === today.getTime();
      });
    } else if (activeScheduleFilter === 'pending') {
      filtered = filtered.filter(item => item.status === 'pending');
    } else if (activeScheduleFilter === 'completed') {
      filtered = filtered.filter(item => item.status === 'completed');
    }
    
    // Sort by date
    return filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  return (
    <div className="enhanced-dashboard-container">
      {showTaskCompletion && (
        <div className="task-completion-animation">
          <div className="completion-checkmark">✅</div>
          <div className="completion-text">Task completed!</div>
        </div>
      )}
      
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🎓 Welcome, {dashboardData.branch} Student!</h1>
          <button onClick={onBackToOnboarding} className="back-button">← Back to Onboarding</button>
        </div>
      </header>

      <div className="dashboard-tabs">
        {[
          { id: 'overview', label: '📊 Overview', emoji: '📊' },
          { id: 'skills', label: '🧠 Skills Assessment', emoji: '🧠' },
          { id: 'roadmap', label: '🗺️ Career Roadmap', emoji: '🗺️' },
          { id: 'schedule', label: '📅 Study Schedule', emoji: '📅' },
          { id: 'projects', label: '🏗️ Projects', emoji: '🏗️' }
        ].map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.emoji} {tab.label.split(' ')[1]}
          </button>
        ))}
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="dashboard-section">
            <h2>📊 Profile Overview</h2>
            <div className="profile-summary-grid">
              <div className="summary-card">
                <div className="card-header">
                  <h3>🎯 Readiness Score</h3>
                </div>
                <div className="readiness-score-section">
                  <div className="score-display">
                    <span className="score-number">{dashboardData.readinessScore}%</span>
                  </div>
                  <div className="score-bar-container">
                    <div 
                      className="score-bar-fill" 
                      style={{ width: `${dashboardData.readinessScore}%` }}
                    ></div>
                  </div>
                  <div className="score-controls">
                    <input 
                      type="number" 
                      min="0" 
                      max="100" 
                      placeholder="Update score"
                      onChange={(e) => updateReadinessScore(parseInt(e.target.value) || 0)}
                    />
                    <button onClick={() => updateReadinessScore(0)}>🔄 Reset</button>
                  </div>
                </div>
              </div>

              <div className="summary-card">
                <div className="card-header">
                  <h3>📈 Progress Summary</h3>
                </div>
                <div className="progress-stats">
                  <div className="stat-item">
                    <span className="stat-label">DSA Topics Covered:</span>
                    <span className="stat-value">{dashboardData.dsaTopics.filter(t => t.covered).length} / {dashboardData.dsaTopics.length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Problems Solved:</span>
                    <span className="stat-value">{dashboardData.problemsSolved}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Completed Tasks:</span>
                    <span className="stat-value">{dashboardData.completedTasksCount}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Pending Tasks:</span>
                    <span className="stat-value">{dashboardData.pendingTasksCount}</span>
                  </div>
                </div>
              </div>

              <div className="summary-card">
                <div className="card-header">
                  <h3>🎯 Career Goal</h3>
                </div>
                <div className="goal-info">
                  <div className="goal-detail">
                    <strong>Goal:</strong> {dashboardData.careerGoal}
                  </div>
                  <div className="goal-detail">
                    <strong>Target:</strong> {dashboardData.targetPreparationDeadline}
                  </div>
                  <div className="goal-detail">
                    <strong>Daily Time:</strong> {dashboardData.dailyAvailablePreparationTime} hours
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="dashboard-section">
            <h2>🧠 Skills Assessment</h2>
            
            <div className="skills-section">
              <div className="skills-card">
                <h3>📚 DSA Topics</h3>
                <div className="skills-grid">
                  {dashboardData.dsaTopics.map((topic, index) => (
                    <div key={index} className="skill-item">
                      <span className="skill-name">{topic.topic}</span>
                      <span className={`skill-status ${topic.covered ? 'covered' : 'pending'}`}>
                        {topic.covered ? '✅ Covered' : '⏳ Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="skills-card">
                <h3>💻 Core Subjects</h3>
                <div className="subjects-grid">
                  {Object.entries(dashboardData.coreSubjects).map(([subject, details]) => (
                    <div key={subject} className="subject-item">
                      <h4>{subject.toUpperCase()}</h4>
                      <div className={`status-badge ${details.status}`}>
                        {details.status}
                      </div>
                      {details.dateCompleted && (
                        <div className="date-completed">
                          Completed: {new Date(details.dateCompleted).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="skills-card">
                <h3>🔗 Coding Profiles</h3>
                <div className="profiles-grid">
                  {Object.entries(dashboardData.codingProfiles).map(([platform, details]) => (
                    <div key={platform} className="profile-item">
                      <h4>{platform.charAt(0).toUpperCase() + platform.slice(1)}</h4>
                      <div className="profile-username">
                        {details.username || 'Not set'}
                      </div>
                      <div className={`status-badge ${details.status}`}>
                        {details.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'roadmap' && (
          <div className="dashboard-section">
            <h2>🗺️ Career Roadmap</h2>
            {!dashboardData.roadmap ? (
              <div className="roadmap-prompt">
                <div className="prompt-icon">🗺️</div>
                <p>You haven't generated your personalized career roadmap yet.</p>
                <button onClick={generateRoadmap} className="generate-roadmap-btn">
                  🚀 Generate My Roadmap
                </button>
              </div>
            ) : (
              <div className="roadmap-content">
                <div className="roadmap-card">
                  <h3>🎯 Priority Subjects</h3>
                  <div className="priority-list">
                    {dashboardData.roadmap.prioritySubjects.map((subject, index) => (
                      <div key={index} className="priority-item">
                        <span className="priority-number">{index + 1}.</span>
                        <span className="priority-subject">{subject}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="roadmap-card">
                  <h3>📋 Roadmap Steps</h3>
                  <div className="steps-list">
                    {dashboardData.roadmap.steps.map((step, index) => (
                      <div key={index} className="step-item">
                        <div className="step-header">
                          <h4>{step.title}</h4>
                          <div className={`step-status ${step.completed ? 'completed' : 'pending'}`}>
                            {step.completed ? '✅ Completed' : '⏳ In Progress'}
                          </div>
                        </div>
                        <p>{step.description}</p>
                        <div className="step-duration">
                          <span>📅 {new Date(step.startDate).toLocaleDateString()} - {new Date(step.endDate).toLocaleDateString()}</span>
                        </div>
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
            <h2>📅 AI-Powered Study Schedule</h2>
            {!dashboardData.dailySchedule || dashboardData.dailySchedule.length === 0 ? (
              <div className="schedule-prompt">
                <div className="prompt-icon">🤖</div>
                <h3>Generate Your Personalized AI Schedule</h3>
                <p>Our AI will create a complete day-by-day preparation plan based on your profile, goals, and timeline.</p>
                <button 
                  onClick={generateAISchedule} 
                  className="generate-schedule-btn"
                  disabled={generatingSchedule}
                >
                  {generatingSchedule ? (
                    <>
                      <span className="spinner"></span> Generating...
                    </>
                  ) : (
                    <>🚀 Generate AI Schedule</>
                  )}
                </button>
              </div>
            ) : (
              <div className="schedule-content">
                <div className="schedule-stats">
                  <div className="stat-card">
                    <div className="stat-icon">✅</div>
                    <div className="stat-info">
                      <div className="stat-value">{dashboardData.dailySchedule.filter(item => item.status === 'completed').length}</div>
                      <div className="stat-label">Completed</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">⏳</div>
                    <div className="stat-info">
                      <div className="stat-value">{dashboardData.dailySchedule.filter(item => item.status === 'pending').length}</div>
                      <div className="stat-label">Pending</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">📈</div>
                    <div className="stat-info">
                      <div className="stat-value">{Math.round((dashboardData.dailySchedule.filter(item => item.status === 'completed').length / dashboardData.dailySchedule.length) * 100)}%</div>
                      <div className="stat-label">Progress</div>
                    </div>
                  </div>
                </div>

                <div className="schedule-filters">
                  <button 
                    className={`filter-btn ${activeScheduleFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveScheduleFilter('all')}
                  >
                    All
                  </button>
                  <button 
                    className={`filter-btn ${activeScheduleFilter === 'today' ? 'active' : ''}`}
                    onClick={() => setActiveScheduleFilter('today')}
                  >
                    Today
                  </button>
                  <button 
                    className={`filter-btn ${activeScheduleFilter === 'pending' ? 'active' : ''}`}
                    onClick={() => setActiveScheduleFilter('pending')}
                  >
                    Pending
                  </button>
                  <button 
                    className={`filter-btn ${activeScheduleFilter === 'completed' ? 'active' : ''}`}
                    onClick={() => setActiveScheduleFilter('completed')}
                  >
                    Completed
                  </button>
                </div>

                <div className="schedule-card">
                  <h3>🎯 Your Schedule</h3>
                  <div className="schedule-list">
                    {getFilteredSchedule().map((item, index) => (
                      <div key={index} className={`schedule-item ${item.status} ${item.type}`}>
                        <div className="schedule-header">
                          <div className="schedule-topic">
                            <h4>{item.topic}</h4>
                            <div className="schedule-meta">
                              <span className={`type-badge ${item.type}`}>
                                {item.type === 'dsa' ? '🧠 DSA' : 
                                 item.type === 'core-subject' ? '📚 Core' :
                                 item.type === 'project' ? '🏗️ Project' :
                                 item.type === 'final-prep' ? '🚀 Final Prep' : item.type}
                              </span>
                              <span className={`priority-badge ${item.taskPriority}`}>
                                {item.taskPriority === 'high' ? '🔴 High' : 
                                 item.taskPriority === 'medium' ? '🟡 Medium' : '🟢 Low'}
                              </span>
                            </div>
                          </div>
                          {item.status === 'pending' && (
                            <button 
                              onClick={() => updateScheduleStatus(item._id, 'completed')}
                              className="complete-button"
                            >
                              ✅ Complete
                            </button>
                          )}
                        </div>
                        {item.subtopics && item.subtopics.length > 0 && (
                          <div className="schedule-subtopics">
                            <strong>Subtopics:</strong>
                            <ul>
                              {item.subtopics.map((subtopic, idx) => (
                                <li key={idx}>{subtopic}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div className="schedule-details">
                          <p>📅 <strong>Date:</strong> {item.date ? new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : 'Not scheduled'}</p>
                          {item.timeAllocation && (
                            <p>⏱️ <strong>Time:</strong> {Math.floor(item.timeAllocation.learning / 60)}h learning, {Math.floor(item.timeAllocation.practice / 60)}h practice</p>
                          )}
                          {item.learningResourceLink && (
                            <p>🔗 <strong>Resource:</strong> <a href={item.learningResourceLink} target="_blank" rel="noopener noreferrer">View Learning Resource</a></p>
                          )}
                          {item.practiceProblemLinks && item.practiceProblemLinks.length > 0 && (
                            <div className="practice-problems">
                              <strong>📝 Practice Problems:</strong>
                              <ul>
                                {item.practiceProblemLinks.map((link, idx) => (
                                  <li key={idx}><a href={link} target="_blank" rel="noopener noreferrer">Problem {idx + 1}</a></li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="dashboard-section">
            <h2>🏗️ Projects</h2>
            <div className="projects-content">
              {dashboardData.projects && dashboardData.projects.length > 0 ? (
                <div className="projects-grid">
                  {dashboardData.projects.map((project, index) => (
                    <div key={index} className="project-card">
                      <div className="project-header">
                        <h3>{project.title}</h3>
                        <div className={`status-badge ${project.status}`}>
                          {project.status}
                        </div>
                      </div>
                      
                      <div className="project-details">
                        <p><strong>🛠️ Tech Stack:</strong> {project.techStack.join(', ')}</p>
                        {project.githubRepoLink && (
                          <p><strong>🔗 GitHub:</strong> <a href={project.githubRepoLink} target="_blank" rel="noopener noreferrer">Repository</a></p>
                        )}
                      </div>
                      
                      <div className="project-steps">
                        <h4>Steps:</h4>
                        <ul className="steps-list">
                          {project.steps.map((step, stepIndex) => (
                            <li key={stepIndex} className={step.completed ? 'completed' : ''}>
                              {step.completed ? '✅ ' : '⏳ '} {step.title}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>🏗️ No projects added yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedDashboard;