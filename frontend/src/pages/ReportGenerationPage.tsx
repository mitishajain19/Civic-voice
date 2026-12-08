import React, { useState, useEffect } from 'react';
import { 
  FileText, Download, CheckCircle2, Clock, 
  FileSpreadsheet, Filter, Sparkles, RefreshCw, AlertCircle 
} from 'lucide-react';
import { generateReport, listReports } from '../services/api';
import { ReportItem } from '../types';

export const ReportGenerationPage: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<ReportItem | null>(null);

  // Filter criteria
  const [title, setTitle] = useState('Monthly Municipal Grievance Intelligence Brief');
  const [category, setCategory] = useState('All Categories');
  const [locality, setLocality] = useState('All Localities');
  const [urgency, setUrgency] = useState('All Urgencies');
  const [dateRange, setDateRange] = useState('Last 30 Days');

  const loadReports = () => {
    setLoading(true);
    listReports()
      .then(setReports)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedReport(null);

    try {
      const rep = await generateReport({
        title,
        category,
        locality,
        urgency,
        date_range: dateRange,
      });
      setGeneratedReport(rep);
      loadReports();
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-slate-100 space-y-10">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <FileText className="w-3.5 h-3.5" />
          <span>ReportLab Autonomous PDF Compiler</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Executive Grievance Report Generation
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Compile evidence-based grievance audits for municipal commissioners, MLAs, and department heads. 
          All statistics, cluster analyses, and action directives are derived directly from PostgreSQL database records.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* REPORT GENERATION CONFIGURATION FORM (1 Col) */}
        <div className="lg:col-span-1 rounded-2xl bg-[#111726] border border-slate-800 p-6 shadow-xl space-y-5">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Filter className="w-4 h-4 text-teal-400" />
            <span>Report Parameters</span>
          </h2>

          <form onSubmit={handleGenerate} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Report Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Civic Category Scope</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="All Categories">All Categories</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Roads">Roads</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Electricity">Electricity</option>
                <option value="Drainage">Drainage</option>
                <option value="Streetlights">Streetlights</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Urban Locality</label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="All Localities">All Localities (Indore Citywide)</option>
                <option value="Vijay Nagar">Vijay Nagar</option>
                <option value="Palasia">Palasia</option>
                <option value="Rajwada">Rajwada</option>
                <option value="Bhanwarkuan">Bhanwarkuan</option>
                <option value="Scheme 54">Scheme 54</option>
                <option value="AB Road">AB Road</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Urgency Filter</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="All Urgencies">All Urgencies</option>
                <option value="Critical">Critical Issues Only</option>
                <option value="High">High Urgency</option>
                <option value="Medium">Medium & Low</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Temporal Window</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="Last 7 Days">Last 7 Days</option>
                <option value="Last 30 Days">Last 30 Days</option>
                <option value="Last 90 Days">Last 90 Days</option>
                <option value="Full Historical Dataset">Full Historical Dataset</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full mt-4 py-3 rounded-lg bg-teal-400 hover:bg-teal-300 disabled:opacity-50 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center space-x-2 shadow-lg"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Compiling PDF Document...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Generate Official PDF</span>
                </>
              )}
            </button>
          </form>

          {/* Newly Generated Download Box */}
          {generatedReport && (
            <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/30 space-y-2 pt-3">
              <div className="flex items-center space-x-2 text-teal-400 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>PDF Ready for Download!</span>
              </div>
              <p className="text-[11px] text-slate-300">
                {generatedReport.title} ({generatedReport.total_complaints} complaints synthesized)
              </p>
              <a
                href={generatedReport.download_url}
                download
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-md bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-xs transition-colors mt-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download ReportLab PDF</span>
              </a>
            </div>
          )}
        </div>

        {/* REPORT ARCHIVE & PREVIEW TABLE (2 Cols) */}
        <div className="lg:col-span-2 rounded-2xl bg-[#111726] border border-slate-800 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-white">Generated Intelligence Reports</h2>
              <p className="text-xs text-slate-400">Download previously compiled municipal reports</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">{reports.length} records</span>
          </div>

          <div className="divide-y divide-slate-800 text-xs">
            {reports.map((r) => (
              <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-teal-400 font-bold text-[11px]">{r.id}</span>
                    <span className="text-[10px] text-slate-500 font-mono">• {new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{r.title}</h3>
                  <p className="text-[11px] text-slate-400">
                    Scope: <b className="text-slate-300">{r.category}</b> in <b className="text-slate-300">{r.locality}</b> ({r.total_complaints} complaints)
                  </p>
                </div>

                <a
                  href={r.download_url}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-xs transition-colors self-start sm:self-center shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-teal-400" />
                  <span>Download PDF</span>
                </a>
              </div>
            ))}

            {reports.length === 0 && !loading && (
              <div className="p-8 text-center text-slate-500">
                No reports generated yet. Click "Generate Official PDF" to create the first report.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
