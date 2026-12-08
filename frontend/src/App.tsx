import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { ComplaintPortalPage } from './pages/ComplaintPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AIIntelligenceCenterPage } from './pages/AIIntelligenceCenterPage';
import { GeographicIntelligencePage } from './pages/GeographicIntelligencePage';
import { CivicPulsePage } from './pages/CivicPulsePage';
import { ReportGenerationPage } from './pages/ReportGenerationPage';
import { TrackComplaintPage } from './pages/TrackComplaintPage';
import { LoginPage } from './pages/LoginPage';

export const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 font-sans selection:bg-teal-500/30 selection:text-teal-200">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/submit" element={<ComplaintPortalPage />} />
            <Route path="/dashboard" element={<AdminDashboardPage />} />
            <Route path="/ai-center" element={<AIIntelligenceCenterPage />} />
            <Route path="/geo" element={<GeographicIntelligencePage />} />
            <Route path="/civicpulse" element={<CivicPulsePage />} />
            <Route path="/reports" element={<ReportGenerationPage />} />
            <Route path="/track" element={<TrackComplaintPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
