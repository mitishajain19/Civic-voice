import React, { useEffect, useState } from 'react';
import { 
  MapPin, Filter, Layers, AlertTriangle, Building2, 
  ChevronRight, RefreshCw, X, ShieldAlert 
} from 'lucide-react';
import { fetchGeoComplaints, fetchGeoHotspots, fetchAreaDetail } from '../services/api';
import { GoogleMapComponent } from '../components/GoogleMapComponent';

export const GeographicIntelligencePage: React.FC = () => {
  const [markers, setMarkers] = useState<any[]>([]);
  const [hotspots, setHotspots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('All');

  // Selected marker detail
  const [selectedMarker, setSelectedMarker] = useState<any | null>(null);

  // Selected locality intelligence panel
  const [selectedArea, setSelectedArea] = useState<any | null>(null);

  const loadGeoData = () => {
    setLoading(true);
    Promise.all([
      fetchGeoComplaints({
        category: selectedCategory,
        urgency: selectedUrgency,
      }),
      fetchGeoHotspots(),
    ])
      .then(([mRes, hRes]) => {
        setMarkers(mRes.markers || []);
        setHotspots(hRes.hotspots || []);
        // Load default area detail
        if (hRes.hotspots && hRes.hotspots.length > 0) {
          fetchAreaDetail(hRes.hotspots[0].locality).then(setSelectedArea).catch(console.error);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadGeoData();
  }, [selectedCategory, selectedUrgency]);

  const handleSelectArea = async (localityName: string) => {
    try {
      const data = await fetchAreaDetail(localityName);
      setSelectedArea(data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-slate-100 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block text-[11px] font-mono tracking-widest text-teal-400 font-semibold uppercase mb-1">
            SPATIAL CIVIC ANALYTICS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Geographic Grievance Map
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real GPS coordinates mapped across Indore municipal sectors with urgency classification.
          </p>
        </div>

        <button
          onClick={loadGeoData}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
          <span>Reload Map Data</span>
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="rounded-xl bg-[#111726] border border-slate-800 p-4 shadow-lg flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center space-x-1.5 text-slate-400 font-medium">
          <Filter className="w-3.5 h-3.5 text-teal-400" />
          <span>Category Filter:</span>
        </div>

        {['All', 'Water Supply', 'Roads', 'Sanitation', 'Electricity', 'Drainage', 'Streetlights'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-teal-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}

        <div className="flex items-center space-x-2 ml-auto">
          <span className="text-slate-400">Urgency:</span>
          <select
            value={selectedUrgency}
            onChange={(e) => setSelectedUrgency(e.target.value)}
            className="rounded bg-[#0d1320] border border-slate-700 px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Urgencies</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* MAIN MAP & DETAIL SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <GoogleMapComponent
            mode="admin"
            markers={markers}
            onMarkerClick={(m) => setSelectedMarker(m)}
            height="540px"
          />

          {/* Marker Details Popup Card if Clicked */}
          {selectedMarker && (
            <div className="rounded-xl bg-[#131926] border border-teal-500/40 p-5 shadow-2xl relative">
              <button
                onClick={() => setSelectedMarker(null)}
                className="absolute top-3 right-3 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center space-x-2 mb-2">
                <span className="font-mono text-teal-400 font-bold text-xs">{selectedMarker.id}</span>
                <span className="text-xs text-slate-400">• {selectedMarker.category}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  selectedMarker.urgency === 'Critical' ? 'bg-red-500/20 text-red-400' :
                  selectedMarker.urgency === 'High' ? 'bg-orange-500/20 text-orange-400' :
                  'bg-amber-500/20 text-amber-400'
                }`}>
                  {selectedMarker.urgency}
                </span>
              </div>

              <p className="text-sm text-slate-100 font-medium leading-relaxed mb-3">
                "{selectedMarker.text}"
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-3 border-t border-slate-800/80">
                <div>
                  <span className="text-slate-500 block">Locality</span>
                  <span className="text-slate-300 font-semibold">{selectedMarker.locality}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Department</span>
                  <span className="text-slate-300 font-semibold">{selectedMarker.department}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Status</span>
                  <span className="text-teal-400 font-semibold">{selectedMarker.status}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Coordinates</span>
                  <span className="text-slate-400 font-mono text-[10px]">{selectedMarker.latitude}, {selectedMarker.longitude}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Locality Detail Panel & Hotspots */}
        <div className="space-y-6">
          
          {/* Locality Intelligence Panel */}
          {selectedArea ? (
            <div className="rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-teal-400 uppercase font-mono font-bold tracking-wider">
                    Sector Intelligence
                  </span>
                  <h3 className="text-lg font-bold text-white">{selectedArea.locality}</h3>
                </div>
                <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-400">
                  <MapPin className="w-4 h-4" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Total Complaints</span>
                  <span className="text-xl font-bold font-mono text-white mt-0.5 block">
                    {selectedArea.total_complaints}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Top Issue</span>
                  <span className="text-sm font-bold text-amber-400 mt-1 block">
                    {selectedArea.most_common_issue}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Critical Alerts</span>
                  <span className="text-lg font-bold font-mono text-red-400 mt-0.5 block">
                    {selectedArea.critical_count}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-[#0d1320] border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Resolved Cases</span>
                  <span className="text-lg font-bold font-mono text-emerald-400 mt-0.5 block">
                    {selectedArea.resolved_count}
                  </span>
                </div>
              </div>

              {/* Recent Complaints in this Locality */}
              <div className="pt-2">
                <span className="text-xs font-semibold text-slate-300 block mb-2">
                  Recent Local Submissions:
                </span>
                <div className="space-y-2">
                  {selectedArea.recent_complaints?.map((rc: any) => (
                    <div key={rc.id} className="p-2.5 rounded bg-[#0d1320] border border-slate-800/80 text-xs">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mb-0.5">
                        <span className="font-mono text-teal-400">{rc.id}</span>
                        <span>{rc.category}</span>
                      </div>
                      <p className="text-slate-200 truncate">{rc.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#111726] border border-slate-800 p-5 text-center text-xs text-slate-500">
              Select a sector to view local intelligence breakdown.
            </div>
          )}

          {/* Urban Hotspot Sectors List */}
          <div className="rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-teal-400" />
              <span>Indore Density Hotspots</span>
            </h3>
            <p className="text-xs text-slate-400">Click a sector to focus intelligence:</p>

            <div className="space-y-2">
              {hotspots.map((hs) => (
                <div
                  key={hs.locality}
                  onClick={() => handleSelectArea(hs.locality)}
                  className={`p-3 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between ${
                    selectedArea?.locality === hs.locality
                      ? 'bg-slate-800 border-teal-500'
                      : 'bg-[#0d1320] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <span className="font-semibold text-white block">{hs.locality}</span>
                    <span className="text-[11px] text-slate-400">
                      Dominant: <b className="text-slate-300">{hs.top_category}</b>
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-bold text-teal-300 block">{hs.complaint_count} reports</span>
                    <span className="text-[10px] text-red-400 font-semibold">{hs.critical_count} critical</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
