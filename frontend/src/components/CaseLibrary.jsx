import React, { useState } from 'react';
import { Database, Search, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { getThumbnailUrl } from '../services/api';

export default function CaseLibrary({ cases, selectedCaseId, onSelectCase }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, real, demo

  const filteredCases = cases.filter(c => {
    if (searchTerm && !c.case_id.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (filterType === 'real' && c.is_demo) return false;
    if (filterType === 'demo' && !c.is_demo) return false;
    return true;
  });

  return (
    <div className="glass-panel p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-lg font-bold text-white uppercase tracking-wider font-heading flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            Patient Case Library
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse and load multi-patient real public dataset cases.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search Case ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:outline-none focus:border-cyan-500"
            />
          </div>
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Cases</option>
            <option value="real">Real Dataset</option>
            <option value="demo">Demo Cases</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {filteredCases.map(c => {
          const isSelected = c.case_id === selectedCaseId;
          return (
            <div 
              key={c.case_id}
              onClick={() => onSelectCase(c.case_id)}
              className={`flex flex-col rounded-xl overflow-hidden border transition-all cursor-pointer ${
                isSelected 
                  ? 'border-cyan-500 bg-slate-900 shadow-md shadow-cyan-500/20 scale-[1.02]' 
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              {/* Thumbnail Area */}
              <div className="relative h-40 bg-black flex items-center justify-center overflow-hidden">
                <img 
                  src={getThumbnailUrl(c.case_id)} 
                  alt={`CT Thumbnail for ${c.case_id}`}
                  className="w-full h-full object-cover opacity-80"
                  onError={(e) => {
                    e.target.onerror = null; 
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="hidden absolute inset-0 items-center justify-center text-xs text-slate-500">
                  No Thumbnail
                </div>
                
                {/* Badges */}
                <div className="absolute top-2 left-2 right-2 flex justify-between items-start">
                  {c.is_demo ? (
                    <span className="px-2 py-1 rounded bg-amber-950/80 border border-amber-800/50 text-[10px] font-bold text-amber-400 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> DEMO
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded bg-cyan-950/80 border border-cyan-800/50 text-[10px] font-bold text-cyan-400">
                      REAL DATASET
                    </span>
                  )}
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-cyan-500 flex items-center justify-center shadow-lg">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                    </span>
                  )}
                </div>
              </div>

              {/* Data Area */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white font-mono">{c.case_id}</h3>
                  <p className="text-[10px] text-slate-400 uppercase">{c.dataset_source}</p>
                </div>
                
                <div className="mt-3 grid grid-cols-2 gap-y-2 text-xs">
                  <div className="flex flex-col">
                    <span className="text-slate-500 text-[10px] uppercase">Liver</span>
                    <span className="text-slate-200">{Math.round(c.liver_volume_cm3)} cm³</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500 text-[10px] uppercase">Tumor Vol</span>
                    <span className="text-slate-200">{Math.round(c.tumor_volume_cm3)} cm³</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500 text-[10px] uppercase">Tumor Count</span>
                    <span className="text-slate-200">{c.tumor_count}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500 text-[10px] uppercase">Burden</span>
                    <span className="text-rose-400 font-semibold">{c.tumor_burden_percent.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Availability badges */}
                <div className="mt-3 flex gap-1 pt-3 border-t border-slate-800">
                  <div title="CT Available" className={`w-2 h-2 rounded-full ${c.has_ct ? 'bg-green-500' : 'bg-slate-700'}`}></div>
                  <div title="Liver Segmentation" className={`w-2 h-2 rounded-full ${c.has_liver ? 'bg-red-500' : 'bg-slate-700'}`}></div>
                  <div title="Tumor Segmentation" className={`w-2 h-2 rounded-full ${c.has_tumor ? 'bg-rose-500' : 'bg-slate-700'}`}></div>
                  <div title="Hepatic Vessels" className={`w-2 h-2 rounded-full ${c.has_hepatic_vessels ? 'bg-blue-500' : 'bg-slate-700'}`}></div>
                  <div title="Portal Vessels" className={`w-2 h-2 rounded-full ${c.has_portal_vessels ? 'bg-purple-500' : 'bg-slate-700'}`}></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
