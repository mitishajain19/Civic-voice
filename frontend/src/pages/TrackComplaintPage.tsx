import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Clock, MapPin, Building2, AlertCircle } from 'lucide-react';
import { fetchComplaintById } from '../services/api';
import { Complaint } from '../types';

export const TrackComplaintPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const [complaintId, setComplaintId] = useState(initialId);
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchComplaint = (idToSearch: string) => {
    if (!idToSearch.trim()) return;
    setLoading(true);
    setError(null);
    fetchComplaintById(idToSearch.trim())
      .then(setComplaint)
      .catch(() => {
        setComplaint(null);
        setError(`Complaint with ID '${idToSearch}' was not found. Please verify the ID.`);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (initialId) {
      searchComplaint(initialId);
    }
  }, [initialId]);

  const stages = ['Submitted', 'In Progress', 'Investigating', 'Resolved'];
  const currentStageIndex = complaint ? stages.indexOf(complaint.status) : 0;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-slate-100 space-y-8">
      
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Track Your Civic Complaint
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Enter your unique tracking reference number (e.g. <b className="text-teal-400">CV-100234</b>) to review 
          real-time municipal dispatch status.
        </p>
      </div>

      {/* Search Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          searchComplaint(complaintId);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
          <input
            type="text"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            placeholder="Enter Complaint ID (e.g. CV-100234)..."
            className="w-full rounded-lg bg-[#111726] border border-slate-700 pl-9 pr-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-teal-500 font-mono"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !complaintId.trim()}
          className="px-6 py-3 rounded-lg bg-teal-400 hover:bg-teal-300 disabled:opacity-50 text-slate-950 font-bold text-sm transition-colors"
        >
          {loading ? 'Locating...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Complaint Detail Card */}
      {complaint && (
        <div className="rounded-2xl bg-[#111726] border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs font-mono font-bold text-teal-400">GRIEVANCE RECORD</span>
              <h2 className="text-2xl font-black text-white font-mono mt-0.5">{complaint.id}</h2>
            </div>

            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded text-xs font-bold ${
                complaint.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                complaint.status === 'In Progress' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                'bg-slate-800 text-slate-300'
              }`}>
                {complaint.status}
              </span>
            </div>
          </div>

          {/* Timeline Stages */}
          <div className="py-4">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2 z-0" />
              {stages.map((st, idx) => {
                const isPassed = idx <= currentStageIndex;
                const isCurrent = idx === currentStageIndex;
                return (
                  <div key={st} className="relative z-10 flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                      isPassed ? 'bg-teal-400 text-slate-950 font-mono shadow-md' : 'bg-slate-800 text-slate-500'
                    }`}>
                      {idx + 1}
                    </div>
                    <span className={`text-[11px] mt-2 font-medium ${isCurrent ? 'text-teal-300 font-bold' : isPassed ? 'text-slate-300' : 'text-slate-600'}`}>
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Complaint Details */}
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Submitted Description</span>
              <p className="text-slate-200 text-sm mt-1 leading-relaxed italic">
                "{complaint.complaint_text}"
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                <span className="text-slate-500 block">Category</span>
                <span className="text-white font-semibold mt-0.5 block">{complaint.category}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                <span className="text-slate-500 block">Department</span>
                <span className="text-white font-semibold mt-0.5 block truncate">{complaint.department_name}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                <span className="text-slate-500 block">Urgency</span>
                <span className="text-amber-400 font-semibold mt-0.5 block">{complaint.urgency}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                <span className="text-slate-500 block">Language</span>
                <span className="text-teal-300 font-semibold mt-0.5 block">{complaint.language}</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800 text-xs flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
              <span className="text-slate-300">{complaint.formatted_address || `${complaint.latitude}, ${complaint.longitude}`}</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
