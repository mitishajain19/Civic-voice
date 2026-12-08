import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Send, MapPin, CheckCircle2, AlertCircle, RefreshCw, 
  Sparkles, Globe, User, Phone, Image, ArrowRight, ShieldAlert 
} from 'lucide-react';
import { submitGrievance, analyzeNLPText } from '../services/api';
import { GoogleMapComponent } from '../components/GoogleMapComponent';
import { Complaint } from '../types';

export const ComplaintPortalPage: React.FC = () => {
  const [complaintText, setComplaintText] = useState('');
  const [detectedLang, setDetectedLang] = useState<string>('English');
  const [langConf, setLangConf] = useState<number>(0.85);

  // Geographic coordinates
  const [lat, setLat] = useState<number>(22.7533);
  const [lng, setLng] = useState<number>(75.8937);
  const [address, setAddress] = useState<string>('Vijay Nagar, Indore, Madhya Pradesh, India');
  const [locality, setLocality] = useState<string>('Vijay Nagar');

  // Contact info
  const [citizenName, setCitizenName] = useState('');
  const [citizenPhone, setCitizenPhone] = useState('');

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    message: string;
    complaint: Complaint;
    similar_complaints_count: number;
    cluster_title?: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick prompt buttons
  const demoPrompts = [
    { text: 'Hamare area mein paani nahi aa raha hai pichle 3 din se.', lang: 'Hinglish' },
    { text: 'There is no water supply in our sector since yesterday morning.', lang: 'English' },
    { text: 'सड़क में बहुत बड़े गड्ढे हैं, दुर्घटना की आशंका बनी रहती है।', lang: 'Hindi' },
    { text: 'Kachra gaadi nahi aayi pichle teen din se, kripya bhejein.', lang: 'Hinglish' },
    { text: 'Transformer sparked loudly with smoke, immediate fire hazard.', lang: 'English' }
  ];

  // Quick language detection indicator as citizen types
  useEffect(() => {
    if (!complaintText.trim()) {
      setDetectedLang('English');
      return;
    }

    const timer = setTimeout(() => {
      // Devanagari detection
      const devanagariCount = (complaintText.match(/[\u0900-\u097F]/g) || []).length;
      if (devanagariCount > 3) {
        setDetectedLang('Hindi');
        setLangConf(0.98);
        return;
      }

      // Hinglish vocabulary detection
      const textLower = complaintText.toLowerCase();
      const hinglishWords = ['nahi', 'paani', 'sadak', 'gaddhe', 'kachra', 'bijli', 'hai', 'raha', 'hamare', 'yahan', 'kripya', 'band'];
      const matches = hinglishWords.filter(w => textLower.includes(w));
      if (matches.length >= 1) {
        setDetectedLang('Hinglish');
        setLangConf(0.95);
      } else {
        setDetectedLang('English');
        setLangConf(0.92);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [complaintText]);

  const handleLocationChange = (newLat: number, newLng: number, newAddress?: string) => {
    setLat(newLat);
    setLng(newLng);
    if (newAddress) {
      setAddress(newAddress);
      // Determine locality
      if (newAddress.includes('Vijay Nagar')) setLocality('Vijay Nagar');
      else if (newAddress.includes('Palasia')) setLocality('Palasia');
      else if (newAddress.includes('Rajwada')) setLocality('Rajwada');
      else if (newAddress.includes('Bhanwarkuan')) setLocality('Bhanwarkuan');
      else if (newAddress.includes('Scheme 54')) setLocality('Scheme 54');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText || complaintText.length < 5) {
      setErrorMessage('Please describe your civic complaint with at least 5 characters.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await submitGrievance({
        complaint_text: complaintText,
        latitude: lat,
        longitude: lng,
        formatted_address: address,
        locality: locality,
        citizen_name: citizenName || undefined,
        citizen_phone: citizenPhone || undefined,
      });
      setSubmittedResult(res);
    } catch (err: any) {
      setErrorMessage(err.message || 'Submission failed. Please check backend connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-slate-100">
      
      {/* Title & Description */}
      <div className="mb-8">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Globe className="w-3.5 h-3.5" />
          <span>Multilingual Citizen Grievance Portal</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Submit Your Civic Complaint
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Report issues regarding water supply, roads, sanitation, electricity, or drainage in 
          <b className="text-slate-200"> Hindi</b>, <b className="text-slate-200">English</b>, or <b className="text-slate-200">Hinglish</b>. 
          Your device location is automatically detected with Google Maps coordinates.
        </p>
      </div>

      {submittedResult ? (
        /* SUCCESS RESULT CARD - Matching Requirements */
        <div className="rounded-2xl bg-[#111726] border border-teal-500/30 p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-teal-500/10 blur-2xl"></div>

          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Complaint Submitted Successfully</span>
              <h2 className="text-2xl font-black text-white font-mono tracking-tight">
                ID: {submittedResult.complaint.id}
              </h2>
            </div>
          </div>

          {/* AI Extraction Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-xl bg-[#0d1320] border border-slate-800 mb-6">
            <div>
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Predicted Category</span>
              <p className="text-sm font-bold text-white mt-0.5">{submittedResult.complaint.category}</p>
            </div>

            <div>
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Detected Language</span>
              <p className="text-sm font-bold text-teal-300 mt-0.5">{submittedResult.complaint.language}</p>
            </div>

            <div>
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Sentiment</span>
              <p className="text-sm font-bold text-slate-200 mt-0.5">{submittedResult.complaint.sentiment}</p>
            </div>

            <div>
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Urgency Level</span>
              <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold mt-0.5 ${
                submittedResult.complaint.urgency === 'Critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                submittedResult.complaint.urgency === 'High' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              }`}>
                {submittedResult.complaint.urgency}
              </span>
            </div>
          </div>

          {/* Assigned Department & Similar Cluster */}
          <div className="space-y-3 mb-8 text-xs text-slate-300">
            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Assigned Municipal Department:</span>
              <span className="font-semibold text-white bg-slate-800 px-2 py-1 rounded">
                {submittedResult.complaint.department_name}
              </span>
            </div>

            {submittedResult.cluster_title && (
              <div className="flex items-center space-x-2">
                <span className="text-slate-400">Identified Collective Issue Cluster:</span>
                <span className="font-semibold text-teal-300 bg-teal-500/10 border border-teal-500/20 px-2.5 py-1 rounded">
                  {submittedResult.cluster_title}
                </span>
              </div>
            )}

            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Semantically Similar Complaints in Area:</span>
              <span className="font-bold text-white font-mono">
                {submittedResult.similar_complaints_count} related submissions
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Verified GPS Location:</span>
              <span className="text-slate-300">
                {submittedResult.complaint.formatted_address || `${lat}, ${lng}`}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/track?id=${submittedResult.complaint.id}`}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-semibold text-xs transition-colors"
            >
              <span>Track Complaint Status</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              onClick={() => {
                setSubmittedResult(null);
                setComplaintText('');
              }}
              className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            >
              Submit Another Grievance
            </button>
          </div>
        </div>
      ) : (
        /* COMPLAINT SUBMISSION FORM */
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Main Complaint Description Input */}
          <div className="rounded-xl bg-[#111726] border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <label htmlFor="complaint-input" className="text-sm font-semibold text-white flex items-center space-x-2">
                <span>Complaint Description</span>
                <span className="text-rose-400">*</span>
              </label>

              {/* AI Real-time Language Indicator Badge */}
              <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs">
                <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
                <span className="text-slate-400">AI Language:</span>
                <span className="font-semibold text-teal-300">{detectedLang}</span>
              </div>
            </div>

            <textarea
              id="complaint-input"
              rows={5}
              value={complaintText}
              onChange={(e) => setComplaintText(e.target.value)}
              placeholder="Describe the problem in detail (e.g. 'Hamare area mein paani nahi aa raha hai pichle 3 din se' or 'Deep potholes on road causing accidents' or 'सड़क पर कचरे का ढेर लगा है')..."
              className="w-full rounded-lg bg-[#0d1320] border border-slate-700 p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all font-sans leading-relaxed"
            />

            {/* Quick Demo Prompts */}
            <div>
              <span className="text-[11px] text-slate-400 font-medium">Quick sample test complaints:</span>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {demoPrompts.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setComplaintText(p.text)}
                    className="text-[11px] px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:border-slate-600 transition-colors text-left"
                  >
                    <span className="text-teal-400 font-mono text-[10px] mr-1">[{p.lang}]</span>
                    <span>{p.text.length > 40 ? p.text.substring(0, 40) + '...' : p.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* GOOGLE MAPS AUTOMATIC LOCATION SECTION */}
          <div className="rounded-xl bg-[#111726] border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-teal-400" />
                  <span>Automatic Location Detection & Google Maps Pin</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Your coordinates are automatically detected. You may drag the pin or click on the map to confirm.
                </p>
              </div>
            </div>

            {/* Interactive Map Component with Geolocation */}
            <GoogleMapComponent
              mode="picker"
              initialLat={lat}
              initialLng={lng}
              onLocationChange={handleLocationChange}
              height="360px"
            />

            {/* Address Review Box */}
            <div className="p-3.5 rounded-lg bg-[#0d1320] border border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">Detected Address for Municipal Dispatch:</span>
              <p className="text-slate-200 font-semibold mt-0.5">
                {address}
              </p>
            </div>
          </div>

          {/* Citizen Contact Details (Optional) */}
          <div className="rounded-xl bg-[#111726] border border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-white">Citizen Information (Optional)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Your Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    placeholder="e.g. Ramesh Verma"
                    className="w-full rounded-lg bg-[#0d1320] border border-slate-700 pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Mobile Number (For SMS updates)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={citizenPhone}
                    onChange={(e) => setCitizenPhone(e.target.value)}
                    placeholder="e.g. +91 98260 XXXXX"
                    className="w-full rounded-lg bg-[#0d1320] border border-slate-700 pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Error Notice */}
          {errorMessage && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit Action */}
          <div className="flex items-center justify-end space-x-4 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !complaintText.trim()}
              className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-lg bg-teal-400 hover:bg-teal-300 disabled:opacity-50 text-slate-950 font-bold text-sm transition-all shadow-lg hover:shadow-teal-400/20"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing NLP & Submitting...</span>
                </>
              ) : (
                <>
                  <span>Submit Grievance</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </form>
      )}

    </div>
  );
};
