import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, Sparkles, Layers, Search, CheckCircle2, 
  ArrowRight, ShieldAlert, Tag, Hash, Cpu, RefreshCw, X 
} from 'lucide-react';
import { analyzeNLPText, fetchClusters, fetchClusterDetails, fetchTopics, runClustering } from '../services/api';
import { NLPAnalysisResult, Cluster } from '../types';

export const AIIntelligenceCenterPage: React.FC = () => {
  const [inputText, setInputText] = useState('Hamare area mein paani nahi aa raha hai pichle 3 din se.');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<NLPAnalysisResult | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);

  // Clusters state
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);
  const [isClustering, setIsClustering] = useState(false);

  // Topics state
  const [topics, setTopics] = useState<any[]>([]);

  // Sample prompt buttons
  const demoPrompts = [
    'Hamare area mein paani nahi aa raha hai pichle 3 din se.',
    'There is no water supply in our sector.',
    'Paani ki supply band hai since yesterday.',
    'Water supply has stopped in our locality.',
    'Sadak mein bahut bade gaddhe hain two-wheelers gir rahe hain.',
    'Transformer sparked loudly with smoke, immediate risk of fire.'
  ];

  useEffect(() => {
    fetchClusters().then(setClusters).catch(console.error);
    fetchTopics().then(data => setTopics(data.topics || [])).catch(console.error);
  }, []);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setActiveStep(1);

    // Sequence stages for visually engaging pipeline demonstration
    setTimeout(() => setActiveStep(2), 250);
    setTimeout(() => setActiveStep(3), 450);
    setTimeout(() => setActiveStep(4), 650);

    try {
      const res = await analyzeNLPText(inputText);
      setTimeout(() => {
        setActiveStep(5);
        setAnalysisResult(res);
        setIsAnalyzing(false);
      }, 850);
    } catch (e) {
      console.error(e);
      setIsAnalyzing(false);
    }
  };

  const handleInspectCluster = async (id: number) => {
    try {
      const details = await fetchClusterDetails(id);
      setSelectedCluster(details);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecluster = async () => {
    setIsClustering(true);
    try {
      await runClustering(3);
      const updated = await fetchClusters();
      setClusters(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsClustering(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-slate-100 space-y-12">
      
      {/* Page Header */}
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Core NLP & ML Pipeline Visualizer</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          AI Grievance Intelligence Center
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Observe actual multilingual natural language inference turn-by-turn. 
          The system translates Hindi, English, and Hinglish into unified 384-dimensional dense semantic vectors, 
          performs HDBSCAN clustering, and extracts explainable urgency rationale.
        </p>
      </div>

      {/* SECTION 1: INTERACTIVE NLP PIPELINE TESTER */}
      <div className="rounded-2xl bg-[#111726] border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-teal-400" />
              <span>Real-Time NLP Model Tester</span>
            </h2>
            <p className="text-xs text-slate-400">
              Type or select a civic grievance to trigger live inference across all models.
            </p>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-lg bg-teal-400 hover:bg-teal-300 disabled:opacity-50 text-slate-950 font-bold text-xs transition-colors self-start sm:self-auto shadow-lg"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing Pipeline...</span>
              </>
            ) : (
              <>
                <span>Analyze Complaint</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Input Text Box */}
        <div>
          <textarea
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter complaint in Hindi, English, or Hinglish..."
            className="w-full rounded-lg bg-[#0d1320] border border-slate-700 p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all font-sans leading-relaxed"
          />

          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="text-[11px] text-slate-400 self-center">Try prompt:</span>
            {demoPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputText(p);
                }}
                className="text-[11px] px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors truncate max-w-xs"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Pipeline Sequence Progress */}
        {isAnalyzing && (
          <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800 space-y-2">
            <div className="flex items-center space-x-2 text-xs text-teal-400 font-semibold">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Live Neural Pipeline Execution</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className={`p-2 rounded border ${activeStep >= 1 ? 'border-teal-500/50 bg-teal-500/10 text-teal-300' : 'border-slate-800 text-slate-600'}`}>
                1. Language Identification
              </div>
              <div className={`p-2 rounded border ${activeStep >= 2 ? 'border-teal-500/50 bg-teal-500/10 text-teal-300' : 'border-slate-800 text-slate-600'}`}>
                2. Category Classification
              </div>
              <div className={`p-2 rounded border ${activeStep >= 3 ? 'border-teal-500/50 bg-teal-500/10 text-teal-300' : 'border-slate-800 text-slate-600'}`}>
                3. Dense 384D Embedding
              </div>
              <div className={`p-2 rounded border ${activeStep >= 4 ? 'border-teal-500/50 bg-teal-500/10 text-teal-300' : 'border-slate-800 text-slate-600'}`}>
                4. Cosine Similarity & Urgency
              </div>
            </div>
          </div>
        )}

        {/* Inference Results View */}
        {analysisResult && (
          <div className="space-y-6 pt-4 border-t border-slate-800">
            {/* Top Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Detected Language</span>
                <p className="text-lg font-bold text-teal-300 mt-1">{analysisResult.language}</p>
                <p className="text-[10px] text-slate-500 font-mono">Confidence: {(analysisResult.language_confidence * 100).toFixed(1)}%</p>
              </div>

              <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Civic Category</span>
                <p className="text-lg font-bold text-white mt-1">{analysisResult.category}</p>
                <p className="text-[10px] text-slate-500 font-mono">{analysisResult.department}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Sentiment</span>
                <p className="text-lg font-bold text-slate-200 mt-1">{analysisResult.sentiment}</p>
                <p className="text-[10px] text-slate-500 font-mono">Score: {analysisResult.sentiment_score}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Urgency Classification</span>
                <p className={`text-lg font-bold mt-1 ${
                  analysisResult.urgency === 'Critical' ? 'text-red-400' :
                  analysisResult.urgency === 'High' ? 'text-orange-400' :
                  analysisResult.urgency === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {analysisResult.urgency}
                </p>
                <p className="text-[10px] text-slate-500 font-mono">Score: {analysisResult.urgency_score}</p>
              </div>
            </div>

            {/* Urgency Rationale Explanation */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <span className="text-teal-400 font-semibold uppercase text-[10px] tracking-wider block mb-1">
                AI Urgency Rationale:
              </span>
              <p className="text-slate-200 leading-relaxed font-sans">
                {analysisResult.urgency_reason}
              </p>
            </div>

            {/* Named Entities Extracted */}
            <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800 text-xs space-y-2">
              <span className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider block">
                Extracted Civic Entities (NER):
              </span>
              <div className="flex flex-wrap gap-2">
                {analysisResult.entities.locations.map((loc, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30 font-mono">
                    📍 Location: {loc}
                  </span>
                ))}
                {analysisResult.entities.durations.map((dur, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono">
                    ⏱ Duration: {dur}
                  </span>
                ))}
                {analysisResult.entities.services.map((srv, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono">
                    🛠 Service: {srv}
                  </span>
                ))}
                {analysisResult.entities.infrastructure.map((inf, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30 font-mono">
                    🏗 Infra: {inf}
                  </span>
                ))}
                {Object.values(analysisResult.entities).every(arr => arr.length === 0) && (
                  <span className="text-slate-500 italic">No specific municipal entities flagged</span>
                )}
              </div>
            </div>

            {/* Nearest Semantically Similar Stored Complaints */}
            <div>
              <h3 className="text-sm font-bold text-white mb-2">
                Discovered Nearest Semantic Neighbors in Database
              </h3>
              <p className="text-xs text-slate-400 mb-3">
                Calculated using cosine distance over 384-dimensional dense semantic embeddings:
              </p>

              <div className="space-y-2">
                {analysisResult.similar_stored_complaints.map((sim, i) => (
                  <div key={i} className="p-3.5 rounded-lg bg-[#0d1320] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-teal-400 font-bold">{sim.id}</span>
                        <span className="text-[10px] text-slate-400 font-mono">[{sim.language}]</span>
                        <span className="text-[10px] text-slate-500">Locality: {sim.locality}</span>
                      </div>
                      <p className="text-slate-200">{sim.complaint_text}</p>
                    </div>

                    <div className="text-right sm:self-center shrink-0">
                      <span className="text-[10px] text-slate-400 uppercase block">Semantic Similarity</span>
                      <span className="text-sm font-bold font-mono text-teal-300">
                        {(sim.similarity_score * 100).toFixed(1)}% match
                      </span>
                    </div>
                  </div>
                ))}

                {analysisResult.similar_stored_complaints.length === 0 && (
                  <p className="text-xs text-slate-500 italic">No matching complaints above similarity threshold.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: HDBSCAN COMPLAINT CLUSTERS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <Layers className="w-5 h-5 text-teal-400" />
              <span>Semantic Complaint Clusters (HDBSCAN Engine)</span>
            </h2>
            <p className="text-xs text-slate-400">
              Collective civic issues automatically grouped by dense semantic embeddings.
            </p>
          </div>

          <button
            onClick={handleRecluster}
            disabled={isClustering}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700 transition-colors self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isClustering ? 'animate-spin text-teal-400' : ''}`} />
            <span>Re-run Clustering</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clusters.map((cl) => (
            <div
              key={cl.id}
              className="rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-lg hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-500/10 text-teal-300 border border-teal-500/30">
                    {cl.cluster_code}
                  </span>
                  <span className="text-xs font-mono font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                    {cl.total_complaints} reports
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white leading-snug">
                  {cl.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2 italic">
                  "{cl.representative_text}"
                </p>

                {/* Keywords */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {cl.keywords.slice(0, 4).map((kw, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-[#0d1320] text-slate-300 border border-slate-800">
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Category</span>
                  <span className="text-slate-300 font-semibold">{cl.category}</span>
                </div>

                <button
                  onClick={() => handleInspectCluster(cl.id)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-teal-300 font-medium text-xs transition-colors"
                >
                  Inspect Cluster →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: BERTopic / c-TF-IDF TOPIC MODELING */}
      <div className="rounded-2xl bg-[#111726] border border-slate-800 p-6 shadow-xl space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-teal-400" />
            <span>Civic Topic Modeling (c-TF-IDF / BERTopic)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Automated topic discovery revealing major thematic vectors across the complaint corpus.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topics.map((t) => (
            <div key={t.topic_id} className="p-4 rounded-xl bg-[#0d1320] border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-teal-400 font-bold">Topic #{t.topic_id}</span>
                <span className="text-[11px] text-slate-400">{t.complaint_count} items</span>
              </div>
              <h4 className="text-xs font-bold text-white">{t.topic_name}</h4>
              <div className="flex flex-wrap gap-1 pt-1">
                {t.keywords.map((kw: string, i: number) => (
                  <span key={i} className="text-[10px] text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CLUSTER DETAIL MODAL */}
      {selectedCluster && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111726] border border-slate-700 rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-teal-400">{selectedCluster.cluster_code}</span>
                <h3 className="text-xl font-bold text-white mt-0.5">{selectedCluster.title}</h3>
                <p className="text-xs text-slate-400">Category: {selectedCluster.category} • Department: {selectedCluster.department_name}</p>
              </div>

              <button
                onClick={() => setSelectedCluster(null)}
                className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Representative Complaint */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <span className="text-teal-400 font-semibold uppercase text-[10px] block mb-1">
                Representative Cluster Medoid (Closest to Centroid):
              </span>
              <p className="text-slate-100 italic text-sm">
                "{selectedCluster.representative_text}"
              </p>
            </div>

            {/* Member Complaints List */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Member Complaints ({selectedCluster.complaints?.length || 0})
              </h4>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
                {(selectedCluster.complaints || []).map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-[#0d1320] border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-teal-400 font-bold">{m.id}</span>
                        <span className="text-[10px] text-slate-400 font-mono">[{m.language}]</span>
                        <span className="text-[10px] text-slate-500">Locality: {m.locality}</span>
                      </div>
                      <p className="text-slate-200 mt-1">{m.text}</p>
                    </div>
                    <span className="text-[10px] text-slate-500 whitespace-nowrap self-start sm:self-center">
                      {m.created_at}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedCluster(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs"
              >
                Close Modal
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
