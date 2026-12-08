import React from 'react';
import { Building2, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#070b12] border-t border-slate-800/80 text-slate-400 text-xs py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 rounded bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 font-mono text-xs font-bold">
              C.
            </div>
            <div>
              <p className="text-slate-200 font-semibold tracking-tight">CivicVoice Grievance Intelligence</p>
              <p className="text-[11px] text-slate-500">“Every Complaint Has a Story. AI Finds the Pattern.”</p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-[11px] text-slate-400">
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              <span>National Competition Prototype</span>
            </span>
            <span>•</span>
            <span>Smart City Municipal Intelligence</span>
            <span>•</span>
            <span>Indore, Madhya Pradesh</span>
          </div>

          <div className="text-[11px] text-slate-500">
            Empowering citizens and municipal administration through Multilingual NLP & HDBSCAN.
          </div>
        </div>
      </div>
    </footer>
  );
};
