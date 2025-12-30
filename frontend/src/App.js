import React, { useState } from 'react';
import './App.css';
import EnhancedOnboardingForm from './components/EnhancedOnboardingForm';
import EnhancedDashboard from './components/EnhancedDashboard';

function App() {
  const [currentView, setCurrentView] = useState('onboarding'); // 'onboarding' or 'dashboard'
  const [currentProfile, setCurrentProfile] = useState(null);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Student Career Guidance System</h1>
      </header>
      <main>
        {currentView === 'onboarding' ? (
          <EnhancedOnboardingForm 
            onboardingComplete={(profile) => {
              setCurrentProfile(profile);
              setCurrentView('dashboard');
            }} 
          />
        ) : (
          <EnhancedDashboard 
            profile={currentProfile}
            onBackToOnboarding={() => setCurrentView('onboarding')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
