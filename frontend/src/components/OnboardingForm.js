import React, { useState } from 'react';
import axios from 'axios';
import './OnboardingForm.css';

const OnboardingForm = ({ onboardingComplete }) => {
  const [formData, setFormData] = useState({
    yearOfStudy: '',
    branch: '',
    collegePlacementBackground: '',
    placementFocus: '',
    careerGoal: '',
    targetCompanies: '',
    expectedSalaryRange: '',
    targetPreparationDeadline: '',
    dailyAvailablePreparationTime: ''
  });

  const [dsaTopics, setDsaTopics] = useState([]);
  const [currentDsaTopic, setCurrentDsaTopic] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleAddDsaTopic = () => {
    if (currentDsaTopic.trim() !== '') {
      setDsaTopics([...dsaTopics, { topic: currentDsaTopic, covered: false }]);
      setCurrentDsaTopic('');
    }
  };

  const handleRemoveDsaTopic = (index) => {
    const updatedTopics = [...dsaTopics];
    updatedTopics.splice(index, 1);
    setDsaTopics(updatedTopics);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare the profile data
      const profileData = {
        ...formData,
        targetCompanies: formData.targetCompanies.split(',').map(company => company.trim()).filter(company => company),
        dsaTopics: dsaTopics.map(topic => ({ ...topic, dateCovered: null })),
        dailyAvailablePreparationTime: parseInt(formData.dailyAvailablePreparationTime)
      };

      // Make API call to create profile
      const response = await axios.post('http://localhost:5000/api/profiles', profileData);
      
      // Call the callback function with the created profile
      onboardingComplete(response.data);
    } catch (error) {
      console.error('Error creating profile:', error);
      alert('Error creating profile. Please try again.');
    }
  };

  return (
    <div className="onboarding-form-container">
      <h2>Student Onboarding</h2>
      <form onSubmit={handleSubmit} className="onboarding-form">
        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="yearOfStudy">Year of Study:</label>
              <select
                id="yearOfStudy"
                name="yearOfStudy"
                value={formData.yearOfStudy}
                onChange={handleChange}
                required
              >
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="branch">Branch/Degree:</label>
              <input
                type="text"
                id="branch"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                placeholder="e.g., Computer Science, Electronics, etc."
                required
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="collegePlacementBackground">College Placement Background:</label>
              <select
                id="collegePlacementBackground"
                name="collegePlacementBackground"
                value={formData.collegePlacementBackground}
                onChange={handleChange}
                required
              >
                <option value="">Select Background</option>
                <option value="good">Good</option>
                <option value="average">Average</option>
                <option value="none">None</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="placementFocus">Placement Focus:</label>
              <select
                id="placementFocus"
                name="placementFocus"
                value={formData.placementFocus}
                onChange={handleChange}
                required
              >
                <option value="">Select Focus</option>
                <option value="on-campus">On-Campus</option>
                <option value="off-campus">Off-Campus</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Career Goals</h3>
          <div className="form-group">
            <label htmlFor="careerGoal">Career Goal:</label>
            <select
              id="careerGoal"
              name="careerGoal"
              value={formData.careerGoal}
              onChange={handleChange}
              required
            >
              <option value="">Select Career Goal</option>
              <option value="product company">Product Company</option>
              <option value="full-stack developer">Full-Stack Developer</option>
              <option value="data analyst">Data Analyst</option>
              <option value="software engineer">Software Engineer</option>
              <option value="machine learning engineer">Machine Learning Engineer</option>
              <option value="devops engineer">DevOps Engineer</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="targetCompanies">Target Companies (comma separated):</label>
            <input
              type="text"
              id="targetCompanies"
              name="targetCompanies"
              value={formData.targetCompanies}
              onChange={handleChange}
              placeholder="e.g., Google, Microsoft, Amazon"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="expectedSalaryRange">Expected Salary Range:</label>
              <input
                type="text"
                id="expectedSalaryRange"
                name="expectedSalaryRange"
                value={formData.expectedSalaryRange}
                onChange={handleChange}
                placeholder="e.g., 8-12 LPA"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="targetPreparationDeadline">Target Preparation Deadline:</label>
              <input
                type="text"
                id="targetPreparationDeadline"
                name="targetPreparationDeadline"
                value={formData.targetPreparationDeadline}
                onChange={handleChange}
                placeholder="e.g., 3rd year 2nd semester"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="dailyAvailablePreparationTime">Daily Available Preparation Time (hours):</label>
            <input
              type="number"
              id="dailyAvailablePreparationTime"
              name="dailyAvailablePreparationTime"
              value={formData.dailyAvailablePreparationTime}
              onChange={handleChange}
              placeholder="e.g., 4"
              min="0"
              max="24"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>DSA Topics</h3>
          <p>Add topics you have covered or plan to cover:</p>
          <div className="form-row">
            <div className="form-group">
              <input
                type="text"
                value={currentDsaTopic}
                onChange={(e) => setCurrentDsaTopic(e.target.value)}
                placeholder="Add DSA topic (e.g., Arrays, Linked Lists)"
              />
              <button type="button" onClick={handleAddDsaTopic}>Add Topic</button>
            </div>
          </div>
          
          <div className="dsa-topics-list">
            {dsaTopics.map((topic, index) => (
              <div key={index} className="dsa-topic-item">
                <span>{topic.topic}</span>
                <button type="button" onClick={() => handleRemoveDsaTopic(index)}>Remove</button>
              </div>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit">Complete Onboarding</button>
        </div>
      </form>
    </div>
  );
};

export default OnboardingForm;