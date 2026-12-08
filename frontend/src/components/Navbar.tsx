import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Building2, PlusCircle, LayoutDashboard, BrainCircuit, 
  MapPin, Activity, FileText, RefreshCw, CheckCircle2 
} from 'lucide-react';
import { seedDemoData } from '../services/api';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [isReseeding, setIsReseeding] = useState(false);
  const [reseedDone, setReseedDone] = useState(false);

  const navLinks = [
    { path: '/', label: 'Overview', icon: Building2 },
    { path: '/submit', label: 'Submit Grievance', icon: PlusCircle },
    { path: '/dashboard', label: 'City Insights', icon: LayoutDashboard },
    { path: '/ai-center', label: 'AI Intelligence', icon: BrainCircuit },
    { path: '/geo', label: 'Geo Map', icon: MapPin },
    { path: '/civicpulse', label: 'CivicPulse', icon: Activity },
    { path: '/reports', label: 'Reports', icon: FileText },
  ];

  const handleReseed = async () => {
    try {
      setIsReseeding(true);
      await seedDemoData(1200);
      setReseedDone(true);
      setTimeout(() => {
        setReseedDone(false);
        window.location.reload();
      }, 1200);
    } catch (e) {
      console.error(e);
    } finally {
      setIsReseeding(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform">
                <span className="font-bold text-lg font-mono">C.</span>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg text-white tracking-tight leading-none group-hover:text-teal-300 transition-colors">
                  CivicVoice
                </span>
                <span className="text-[10px] text-slate-400 tracking-wider font-medium mt-0.5">
                  Understand your city. Improve your city.
                </span>
              </div>
            </Link>

            {/* City Intelligence Badge */}
            <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>City intelligence</span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-slate-800 text-teal-300 border border-slate-700 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-400' : 'text-slate-500'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Action & Reseed Buttons */}
          <div className="flex items-center space-x-2.5">
            {/* Reseed demo button for competition */}
            <button
              onClick={handleReseed}
              disabled={isReseeding}
              title="Reset and regenerate 1,200 reproducible civic complaints"
              className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 text-xs rounded-md bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-600 transition-all"
            >
              <RefreshCw className={`w-3 h-3 text-slate-400 ${isReseeding ? 'animate-spin text-teal-400' : ''}`} />
              <span>{reseedDone ? 'Reseeded!' : 'Reset Demo'}</span>
              {reseedDone && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
            </button>

            {/* Login / Portal Link */}
            <Link
              to="/login"
              className="flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors"
            >
              <span>Login</span>
              <span className="text-slate-400">→</span>
            </Link>
          </div>

        </div>
      </div>
    </header>
  );
};
