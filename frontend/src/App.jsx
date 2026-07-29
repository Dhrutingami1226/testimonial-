import { useState } from 'react';
import SubmitForm from './components/SubmitForm';
import AdminDashboard from './components/AdminDashboard';
import PublicWall from './components/PublicWall';

export default function App() {
  const [currentTab, setCurrentTab] = useState('submit');

  return (
    <div className="app-layout">
      <header className="app-navbar">
        <div className="nav-brand">
          <span className="brand-logo"></span> TestimonialHub
        </div>
        <nav className="nav-links">
          <button 
            className={`nav-item ${currentTab === 'submit' ? 'active' : ''}`}
            onClick={() => setCurrentTab('submit')}
          >
            Submit Form
          </button>
          <button 
            className={`nav-item ${currentTab === 'wall' ? 'active' : ''}`}
            onClick={() => setCurrentTab('wall')}
          >
            Public Wall
          </button>
          <button 
            className={`nav-item ${currentTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentTab('dashboard')}
          >
            Moderation Dashboard
          </button>
        </nav>
      </header>

      <main className="main-content">
        {currentTab === 'submit' && <SubmitForm />}
        {currentTab === 'wall' && <PublicWall />}
        {currentTab === 'dashboard' && <AdminDashboard />}
      </main>

    </div>
  );
}
