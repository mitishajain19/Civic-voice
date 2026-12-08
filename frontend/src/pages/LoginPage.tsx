import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Lock, ArrowRight, Building2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@civicvoice.gov.in');
  const [password, setPassword] = useState('admin123');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Demo login success
    navigate('/dashboard');
  };

  const handleFillAdmin = () => {
    setEmail('admin@civicvoice.gov.in');
    setPassword('admin123');
  };

  const handleFillCitizen = () => {
    setEmail('citizen@civicvoice.gov.in');
    setPassword('citizen123');
  };

  return (
    <div className="min-h-screen py-16 px-4 flex items-center justify-center text-slate-100">
      <div className="max-w-md w-full rounded-2xl bg-[#111726] border border-slate-800 p-8 shadow-2xl space-y-6">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 mx-auto font-mono text-xl font-bold">
            C.
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Sign In to CivicVoice
          </h1>
          <p className="text-xs text-slate-400">
            Municipal Command & Citizen Grievance Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Email Address</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg bg-[#0d1320] border border-slate-700 pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-1 font-medium">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg bg-[#0d1320] border border-slate-700 pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-lg"
          >
            <span>Access Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Demo Fast Fill Buttons */}
        <div className="pt-4 border-t border-slate-800 space-y-2 text-center text-xs">
          <span className="text-slate-500 block text-[11px]">Competition Demo Quick-Fill:</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleFillAdmin}
              className="flex-1 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-teal-300 border border-slate-700 text-[11px]"
            >
              Fill Chief Admin
            </button>
            <button
              type="button"
              onClick={handleFillCitizen}
              className="flex-1 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px]"
            >
              Fill Citizen
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
