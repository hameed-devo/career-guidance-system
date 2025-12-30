import React, { useState } from 'react';
import axios from 'axios';
import { 
  companySuggestions, 
  careerRoleSuggestions, 
  dsaTopicSuggestions, 
  placementSuggestions,
  studyHoursSuggestions,
  branchSuggestions,
  yearOfStudySuggestions,
  placementFocusSuggestions
} from '../utils/suggestions';
import AutoCompleteInput from './common/AutoCompleteInput';
import './EnhancedOnboardingForm.css';

const EnhancedOnboardingForm = ({ onboardingComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    yearOfStudy: '',
    branch: '',
    collegePlacementBackground: '',
    placementFocus: '',
    careerGoal: '',
    targetCompanies: [],
    expectedSalaryRange: '',
    targetPreparationDeadline: '',
    dailyAvailablePreparationTime: '',
    dsaTopics: [],
    codingProfiles: {
      leetcode: { username: '', status: 'not-created' },
      geeksforgeeks: { username: '', status: 'not-created' },
      github: { username: '', status: 'not-created' },
      linkedin: { username: '', status: 'not-created' }
    }
  });

  const [dsaTopicInput, setDsaTopicInput] = useState('');
  const [dsaTopics, setDsaTopics] = useState([]);
  const [dateError, setDateError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalSteps = 4;

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCodingProfileChange = (platform, field, value) => {
    setFormData(prev => ({
      ...prev,
      codingProfiles: {
        ...prev.codingProfiles,
        [platform]: {
          ...prev.codingProfiles[platform],
          [field]: value
        }
      }
    }));
  };

  const handleAddDsaTopic = () => {
    if (dsaTopicInput.trim() && !dsaTopics.includes(dsaTopicInput.trim())) {
      setDsaTopics([...dsaTopics, dsaTopicInput.trim()]);
      setDsaTopicInput('');
    }
  };

  const handleRemoveDsaTopic = (topic) => {
    setDsaTopics(dsaTopics.filter(t => t !== topic));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  // Helper function to normalize collegePlacementBackground value
  const normalizeCollegePlacementBackground = (value) => {
    if (!value) return '';
    const lower = value.toLowerCase();
    if (lower.includes('good')) return 'good';
    if (lower.includes('average')) return 'average';
    if (lower.includes('no') || lower.includes('none')) return 'none';
    return value; // Return as-is if no match
  };

  // Helper function to normalize placementFocus value
  const normalizePlacementFocus = (value) => {
    if (!value) return '';
    const lower = value.toLowerCase();
    if (lower.includes('on-campus')) return 'on-campus';
    if (lower.includes('off-campus')) return 'off-campus';
    // If "Both" is selected, default to 'on-campus' as backend doesn't support "Both"
    if (lower.includes('both')) return 'on-campus';
    return value; // Return as-is if no match
  };

  // Helper function to parse dailyAvailablePreparationTime from string to number
  const parseDailyHours = (value) => {
    if (!value) return 0;
    // Handle string formats like "1-2 hours", "2-4 hours", etc.
    const match = value.match(/(\d+)/);
    if (match) {
      // Extract the first number and use it as base hours
      const baseHours = parseInt(match[1], 10);
      // For ranges like "1-2", use the midpoint; for single numbers, use as-is
      const rangeMatch = value.match(/(\d+)-(\d+)/);
      if (rangeMatch) {
        const min = parseInt(rangeMatch[1], 10);
        const max = parseInt(rangeMatch[2], 10);
        return Math.round((min + max) / 2); // Use midpoint of range
      }
      // For "8+ hours", return 8
      if (value.includes('8+')) return 8;
      return baseHours;
    }
    // Try direct parseInt as fallback
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? 0 : parsed;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate date before submission
    if (formData.targetPreparationDeadline) {
      const date = new Date(formData.targetPreparationDeadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (isNaN(date.getTime()) || date <= today) {
        setDateError('Please select a valid future date for the deadline');
        return;
      }
    }
    
    if (isSubmitting) return; // Prevent double submission
    
    try {
      setIsSubmitting(true);
      // Normalize and prepare the profile data
      const normalizedPlacementBackground = normalizeCollegePlacementBackground(formData.collegePlacementBackground);
      const normalizedPlacementFocus = normalizePlacementFocus(formData.placementFocus);
      const parsedDailyHours = parseDailyHours(formData.dailyAvailablePreparationTime);

      // Clean up coding profiles - ensure username is empty string (not undefined/null) when status is 'not-created'
      const cleanedCodingProfiles = {};
      Object.keys(formData.codingProfiles).forEach(platform => {
        const profile = formData.codingProfiles[platform];
        cleanedCodingProfiles[platform] = {
          username: profile.status === 'not-created' ? '' : (profile.username || ''),
          status: profile.status || 'not-created'
        };
      });

      // Prepare the profile data
      const profileData = {
        yearOfStudy: formData.yearOfStudy || '',
        branch: formData.branch || '',
        collegePlacementBackground: normalizedPlacementBackground,
        placementFocus: normalizedPlacementFocus,
        careerGoal: formData.careerGoal || '',
        targetCompanies: Array.isArray(formData.targetCompanies) ? formData.targetCompanies : [],
        expectedSalaryRange: formData.expectedSalaryRange || '',
        targetPreparationDeadline: formData.targetPreparationDeadline || '',
        dailyAvailablePreparationTime: parsedDailyHours,
        dsaTopics: dsaTopics.map(topic => ({ 
          topic: typeof topic === 'string' ? topic : topic.topic, 
          covered: false, 
          dateCovered: null 
        })),
        codingProfiles: cleanedCodingProfiles
      };

      // Validate required fields before submission
      const validPlacementBackgrounds = ['good', 'average', 'none'];
      const validPlacementFocuses = ['on-campus', 'off-campus'];
      
      if (!profileData.yearOfStudy || !profileData.branch || !profileData.careerGoal) {
        alert('Please fill in all required fields: Year of Study, Branch, and Career Goal.');
        return;
      }
      
      if (!profileData.collegePlacementBackground || !validPlacementBackgrounds.includes(profileData.collegePlacementBackground)) {
        alert('Please select a valid College Placement Background option.');
        return;
      }
      
      if (!profileData.placementFocus || !validPlacementFocuses.includes(profileData.placementFocus)) {
        alert('Please select a valid Placement Focus option (On-Campus or Off-Campus).');
        return;
      }

      // Log the payload for debugging (in development)
      if (process.env.NODE_ENV === 'development') {
        console.log('Submitting profile data:', profileData);
      }

      // Make API call to create profile
      const response = await axios.post('http://localhost:5000/api/profiles', profileData);
      
      // Show success message
      alert('Profile created successfully! 🎉');
      
      // Call the callback function with the created profile
      onboardingComplete(response.data);
    } catch (error) {
      console.error('Error creating profile:', error);
      
      // Extract and show meaningful error message
      let errorMessage = 'Error creating profile. Please try again.';
      
      if (error.response) {
        // Backend responded with error status
        const backendError = error.response.data;
        if (backendError && backendError.message) {
          errorMessage = `Error: ${backendError.message}`;
        } else {
          errorMessage = `Server error: ${error.response.status} - ${error.response.statusText}`;
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Network error: Could not connect to server. Please check if the server is running.';
      } else {
        // Error setting up the request
        errorMessage = `Error: ${error.message}`;
      }
      
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="step-content">
            <h2>🎓 Student Information</h2>
            <p>Let's start with your basic details</p>
            
            <div className="form-row">
              <AutoCompleteInput
                suggestions={yearOfStudySuggestions}
                placeholder="Select your year of study"
                label="Year of Study"
                value={formData.yearOfStudy}
                onSelect={(value) => handleInputChange('yearOfStudy', value)}
                helperText="Which year are you currently in?"
              />
              
              <AutoCompleteInput
                suggestions={branchSuggestions}
                placeholder="Select your branch/degree"
                label="Branch/Degree"
                value={formData.branch}
                onSelect={(value) => handleInputChange('branch', value)}
                helperText="What's your field of study?"
              />
            </div>
            
            <AutoCompleteInput
              suggestions={placementSuggestions}
              placeholder="Select placement background"
              label="College Placement Background"
              value={formData.collegePlacementBackground}
              onSelect={(value) => handleInputChange('collegePlacementBackground', value)}
              helperText="How would you describe your college's placement scenario?"
            />
            
            <AutoCompleteInput
              suggestions={placementFocusSuggestions}
              placeholder="Select placement focus"
              label="Placement Focus"
              value={formData.placementFocus}
              onSelect={(value) => handleInputChange('placementFocus', value)}
              helperText="Are you focusing on on-campus or off-campus placements?"
            />
          </div>
        );
      
      case 2:
        return (
          <div className="step-content">
            <h2>🎯 Career Goals</h2>
            <p>What are your career aspirations?</p>
            
            <AutoCompleteInput
              suggestions={careerRoleSuggestions}
              placeholder="Select your career goal"
              label="Career Goal"
              value={formData.careerGoal}
              onSelect={(value) => handleInputChange('careerGoal', value)}
              helperText="What role are you aiming for?"
            />
            
            <AutoCompleteInput
              suggestions={companySuggestions}
              placeholder="Add target companies (type and select)"
              label="Target Companies"
              value={formData.targetCompanies}
              onSelect={(value) => handleInputChange('targetCompanies', value)}
              multiSelect={true}
              helperText="Which companies are you interested in? (Select multiple)"
            />
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="expectedSalaryRange">Expected Salary Range 💰</label>
                <input
                  type="text"
                  id="expectedSalaryRange"
                  value={formData.expectedSalaryRange}
                  onChange={(e) => handleInputChange('expectedSalaryRange', e.target.value)}
                  placeholder="e.g., 8-12 LPA"
                />
                <div className="helper-text">What's your expected salary range?</div>
              </div>
              
              <div className="form-group">
                <label htmlFor="targetPreparationDeadline">Target Preparation Deadline 📅</label>
                <input
                  type="date"
                  id="targetPreparationDeadline"
                  value={formData.targetPreparationDeadline}
                  onChange={(e) => {
                    const selectedDate = e.target.value;
                    handleInputChange('targetPreparationDeadline', selectedDate);
                    
                    // Validate date
                    if (selectedDate) {
                      const date = new Date(selectedDate);
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      
                      if (isNaN(date.getTime())) {
                        setDateError('Invalid date selected');
                      } else if (date <= today) {
                        setDateError('Deadline must be in the future');
                      } else {
                        setDateError('');
                      }
                    } else {
                      setDateError('');
                    }
                  }}
                  min={new Date().toISOString().split('T')[0]}
                />
                {dateError ? (
                  <div className="error-text">{dateError}</div>
                ) : (
                  <div className="helper-text">When do you want to be ready by? (Must be a future date)</div>
                )}
              </div>
            </div>
            
            <AutoCompleteInput
              suggestions={studyHoursSuggestions}
              placeholder="Select daily study hours"
              label="Daily Available Preparation Time 🕐"
              value={formData.dailyAvailablePreparationTime}
              onSelect={(value) => handleInputChange('dailyAvailablePreparationTime', value)}
              helperText="How many hours can you dedicate daily?"
            />
          </div>
        );
      
      case 3:
        return (
          <div className="step-content">
            <h2>📘 Skills & Learning</h2>
            <p>Let's track your learning progress</p>
            
            <div className="dsa-section">
              <h3>Which DSA topics have you covered so far? 🧠</h3>
              <div className="input-with-button">
                <input
                  type="text"
                  value={dsaTopicInput}
                  onChange={(e) => setDsaTopicInput(e.target.value)}
                  placeholder="Add DSA topic (e.g., Arrays, Linked List)"
                />
                <button type="button" onClick={handleAddDsaTopic}>Add</button>
              </div>
              
              {dsaTopics.length > 0 && (
                <div className="selected-topics">
                  {dsaTopics.map((topic, index) => (
                    <div key={index} className="topic-tag">
                      {topic}
                      <button type="button" onClick={() => handleRemoveDsaTopic(topic)}>×</button>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="suggestions-grid">
                {dsaTopicSuggestions.slice(0, 6).map((suggestion, index) => (
                  <button
                    key={index}
                    type="button"
                    className="suggestion-tag"
                    onClick={() => {
                      if (!dsaTopics.includes(suggestion)) {
                        setDsaTopics([...dsaTopics, suggestion]);
                      }
                      setDsaTopicInput('');
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="coding-profiles-section">
              <h3>Your Coding Profiles 👨‍💻</h3>
              <p>Let's track your coding profiles (you can create them later too)</p>
              
              {Object.keys(formData.codingProfiles).map((platform) => {
                const platformDisplayName = platform.charAt(0).toUpperCase() + platform.slice(1);
                const hasAccount = formData.codingProfiles[platform].status === 'created';
                
                return (
                  <div key={platform} className="coding-profile">
                    <div className="form-group">
                      <label>Have you created a {platformDisplayName} account?</label>
                      <div className="radio-group">
                        <label className="radio-label">
                          <input
                            type="radio"
                            name={`${platform}-account`}
                            value="yes"
                            checked={hasAccount}
                            onChange={() => handleCodingProfileChange(platform, 'status', 'created')}
                          />
                          <span>Yes</span>
                        </label>
                        <label className="radio-label">
                          <input
                            type="radio"
                            name={`${platform}-account`}
                            value="no"
                            checked={!hasAccount}
                            onChange={() => {
                              handleCodingProfileChange(platform, 'status', 'not-created');
                              handleCodingProfileChange(platform, 'username', '');
                            }}
                          />
                          <span>No</span>
                        </label>
                      </div>
                    </div>
                    
                    {hasAccount && (
                      <div className="form-group">
                        <label>{platformDisplayName} Profile Link/Username</label>
                        <input
                          type="text"
                          value={formData.codingProfiles[platform].username}
                          onChange={(e) => handleCodingProfileChange(platform, 'username', e.target.value)}
                          placeholder={`Enter your ${platformDisplayName} profile link or username`}
                        />
                        <div className="helper-text">
                          Provide your {platformDisplayName} profile URL or username
                        </div>
                      </div>
                    )}
                    
                    {!hasAccount && (
                      <div className="helper-text">
                        No problem! You can create a {platformDisplayName} account later.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="step-content">
            <h2>✅ Review & Complete</h2>
            <p>Review your information before submitting</p>
            
            <div className="review-section">
              <div className="review-item">
                <strong>Year of Study:</strong> {formData.yearOfStudy}
              </div>
              <div className="review-item">
                <strong>Branch:</strong> {formData.branch}
              </div>
              <div className="review-item">
                <strong>Placement Background:</strong> {formData.collegePlacementBackground}
              </div>
              <div className="review-item">
                <strong>Career Goal:</strong> {formData.careerGoal}
              </div>
              <div className="review-item">
                <strong>Target Companies:</strong> {formData.targetCompanies.join(', ') || 'None selected'}
              </div>
              <div className="review-item">
                <strong>DSA Topics:</strong> {dsaTopics.join(', ') || 'None added'}
              </div>
            </div>
            
            <div className="completion-message">
              <h3>🚀 Ready to Start Your Journey?</h3>
              <p>You're all set! Complete onboarding to access your personalized career guidance dashboard.</p>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="enhanced-onboarding-container">
      <div className="onboarding-header">
        <h1>Student Career Guidance System</h1>
        <p>Build your personalized career roadmap step by step</p>
      </div>
      
      <div className="progress-bar-container">
        <div className="progress-bar">
          {[...Array(totalSteps)].map((_, index) => (
            <div 
              key={index} 
              className={`progress-step ${index < step ? 'completed' : index === step - 1 ? 'current' : ''}`}
            >
              <div className="step-number">{index + 1}</div>
              <div className="step-line"></div>
            </div>
          ))}
        </div>
        
        <div className="step-indicator">
          Step {step} of {totalSteps}
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="onboarding-form">
        <div className="form-step">
          {renderStep()}
        </div>
        
        <div className="form-navigation">
          <button 
            type="button" 
            onClick={handlePrevious}
            disabled={step === 1}
            className="nav-button prev-button"
          >
            ← Previous
          </button>
          
          {step < totalSteps ? (
            <button 
              type="button" 
              onClick={handleNext}
              className="nav-button next-button"
            >
              Next →
            </button>
          ) : (
            <button 
              type="submit"
              className="nav-button submit-button"
              disabled={isSubmitting || !!dateError}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span> Submitting...
                </>
              ) : (
                <>Complete Onboarding 🚀</>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default EnhancedOnboardingForm;