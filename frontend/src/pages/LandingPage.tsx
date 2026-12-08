import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, PlusCircle, ArrowRight, BrainCircuit, 
  MapPin, Activity, FileSpreadsheet, Sparkles, CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { fetchAnalyticsOverview } from '../services/api';
import { AnalyticsOverview } from '../types';

export const LandingPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);

  useEffect(() => {
    fetchAnalyticsOverview()
      .then(setAnalytics)
      .catch((e) => console.error(e));
  }, []);

  const totalComplaints = analytics?.overview?.total_complaints || 2480;
  const totalLocalities = analytics?.overview?.total_localities || 18;

  return (
    <div className="min-h-screen text-slate-100 bg-[#0B0F19]">
      
      {/* HERO SECTION - Matching Screenshot 2 & 3 */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-2xl bg-gradient-to-br from-[#122336] via-[#0E1A29] to-[#0A121D] border border-slate-800/80 p-8 sm:p-14 shadow-2xl overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl pointer-events-none"></div>

          <div className="max-w-3xl">
            {/* Tagline Pill */}
            <div className="inline-block text-[11px] font-mono tracking-widest text-teal-400 font-semibold uppercase mb-4">
              A SMARTER WAY TO LISTEN TO CITIZENS
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-6">
              One city.<br />
              Thousands of voices.<br />
              <span className="text-teal-300">Clearer priorities.</span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed mb-8 max-w-2xl">
              We analyze citizen complaints together to discover what is happening across a city, 
              where problems are recurring, and what needs attention first.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 mb-12">
              <Link
                to="/dashboard"
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-semibold text-sm transition-all shadow-lg hover:shadow-teal-400/20"
              >
                <span>Explore City Insights</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/submit"
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white font-medium text-sm border border-slate-700 transition-colors"
              >
                <span>Submit a Complaint</span>
                <PlusCircle className="w-4 h-4 text-teal-400" />
              </Link>
            </div>

            {/* Platform Stats Row */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-800/80 max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                  {totalComplaints.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 mt-1">Complaints analyzed</div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                  {totalLocalities}
                </div>
                <div className="text-xs text-slate-400 mt-1">Localities covered</div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                  8
                </div>
                <div className="text-xs text-slate-400 mt-1">Civic categories</div>
              </div>
            </div>
          </div>

          {/* Scroll Down Indicator */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 animate-bounce">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW DUAL CARD - Matching Screenshot 1 */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">CivicVoice Complaint Analysis</h2>
            <p className="text-xs text-slate-400 mt-0.5">Real-time synthesis of cross-lingual civic grievances</p>
          </div>
          <Link to="/dashboard" className="text-xs text-teal-400 hover:text-teal-300 font-medium flex items-center space-x-1">
            <span>View Full Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Card 1: What problems are occurring? Reported complaint categories */}
          <div className="rounded-xl bg-[#131926] border border-slate-800 p-6 shadow-xl">
            <h3 className="text-base font-bold text-white">What problems are occurring?</h3>
            <p className="text-xs text-slate-400 mb-6">Reported complaint categories across all localities</p>

            <div className="space-y-5">
              {[
                { name: 'Garbage management', pct: 32, color: 'bg-amber-500' },
                { name: 'Road damage', pct: 25, color: 'bg-emerald-400' },
                { name: 'Water supply', pct: 19, color: 'bg-rose-400' },
                { name: 'Drainage', pct: 14, color: 'bg-purple-400' },
                { name: 'Other issues', pct: 10, color: 'bg-cyan-400' },
              ].map((cat) => (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium">{cat.name}</span>
                    <span className="text-white font-mono font-bold">{cat.pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${cat.color} transition-all duration-1000`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Where are problems occurring? Illustrative locality-level problem map */}
          <div className="rounded-xl bg-[#131926] border border-slate-800 p-6 shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Where are problems occurring?</h3>
              <p className="text-xs text-slate-400 mb-4">Illustrative locality-level problem map</p>

              {/* Schematic Map Representation */}
              <div className="relative w-full h-48 rounded-lg bg-[#0E1420] border border-slate-800 overflow-hidden p-4 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none">
                  <line x1="15%" y1="20%" x2="85%" y2="80%" stroke="#475569" strokeWidth="2" />
                  <line x1="10%" y1="70%" x2="90%" y2="30%" stroke="#475569" strokeWidth="2" />
                  <line x1="50%" y1="10%" x2="50%" y2="90%" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
                </svg>

                {/* Hotspot Nodes */}
                <div className="absolute top-[25%] left-[25%] flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-rose-500/20 border border-rose-500 flex items-center justify-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono mt-1">Zone A (Vijay Nagar)</span>
                </div>

                <div className="absolute top-[40%] right-[25%] flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500 flex items-center justify-center">
                    <span className="w-3.5 h-3.5 rounded-full bg-amber-500"></span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono mt-1">Zone B (Palasia)</span>
                </div>

                <div className="absolute bottom-[20%] left-[45%] flex flex-col items-center">
                  <div className="w-5 h-5 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-teal-400"></span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono mt-1">Zone D (Bhanwarkuan)</span>
                </div>
              </div>
            </div>

            {/* Map Legend */}
            <div className="flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-800/80 mt-4">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span>Higher complaint density</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
                <span>Lower density</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ISSUES THAT NEED ATTENTION SECTION - Matching Screenshot 4 */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-xl bg-[#131926] border border-slate-800 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Issues that need attention</h3>
              <p className="text-xs text-slate-400">Based on frequency, severity and recurrence</p>
            </div>
            <div className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs">
              Priority analysis
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {/* Item 1 */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-white">Garbage accumulation</h4>
                <p className="text-xs text-slate-400 mt-0.5">Recurring reports · Multiple localities (Rajwada, Scheme 54)</p>
              </div>
              <span className="px-3 py-1 rounded text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                High
              </span>
            </div>

            {/* Item 2 */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-white">Water supply disruption</h4>
                <p className="text-xs text-slate-400 mt-0.5">High severity · Repeated reports (Vijay Nagar surge: 86 reports)</p>
              </div>
              <span className="px-3 py-1 rounded text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                High
              </span>
            </div>

            {/* Item 3 */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-white">Damaged street roads</h4>
                <p className="text-xs text-slate-400 mt-0.5">Frequent reports · Growing trend (Palasia main road)</p>
              </div>
              <span className="px-3 py-1 rounded text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Medium
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CORE DIFFERENTIATOR & HOW IT WORKS */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="px-3 py-1 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20 text-xs font-semibold uppercase tracking-wider">
            Core Differentiator
          </span>
          <h2 className="text-3xl font-bold text-white tracking-tight mt-3">
            “Every Complaint Has a Story. AI Finds the Pattern.”
          </h2>
          <p className="text-sm text-slate-400 mt-3">
            Unlike traditional complaint portals where complaints are handled in isolation, 
            CivicVoice analyzes multilingual complaints collectively using semantic embeddings 
            and density clustering to detect chronic civic failures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl bg-[#111726] border border-slate-800 p-6">
            <div className="w-10 h-10 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-4">
              <span className="font-bold font-mono">01</span>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Multilingual Understanding</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Citizens submit grievances naturally in Hindi, English, or Hinglish. 
              Our NLP pipeline normalizes, extracts entities, and creates 384D semantic embeddings.
            </p>
          </div>

          <div className="rounded-xl bg-[#111726] border border-slate-800 p-6">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
              <span className="font-bold font-mono">02</span>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">HDBSCAN Semantic Clustering</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The system groups related problems written in completely different languages into 
              coherent issue clusters without forcing unrelated noise.
            </p>
          </div>

          <div className="rounded-xl bg-[#111726] border border-slate-800 p-6">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <span className="font-bold font-mono">03</span>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">CivicPulse & Map Intelligence</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Identifies sudden velocity spikes (e.g., 12 to 86 complaints) with Z-scores, 
              displays markers on Google Maps, and generates official PDF directives.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
