import React, { useState, useEffect } from 'react';
import { GitCompare, X, Activity } from 'lucide-react';
import { getSliceUrl } from '../services/api';

export default function CaseComparison({ cases, selectedCaseId, onClose }) {
  const [caseBId, setCaseBId] = useState('');
  const [caseAData, setCaseAData] = useState(null);
  const [caseBData, setCaseBData] = useState(null);

  useEffect(() => {
    // caseA is always the currently selected case
    const ca = cases.find(c => c.case_id === selectedCaseId);
    setCaseAData(ca);
  }, [selectedCaseId, cases]);

  useEffect(() => {
    if (caseBId) {
      const cb = cases.find(c => c.case_id === caseBId);
      setCaseBData(cb);
    } else {
      setCaseBData(null);
    }
  }, [caseBId, cases]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4 md:p-8 overflow-y-auto">
      <div className="relative max-w-6xl w-full bg-[#070B14] rounded-xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900">
          <div className="flex items-center gap-2 text-white">
            <GitCompare className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold uppercase tracking-wider font-heading">
              Case Comparison Mode
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Case A */}
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                <span className="text-xs text-slate-500 uppercase block mb-1">Case A (Current)</span>
                <h3 className="text-xl font-bold text-white">{caseAData?.case_id}</h3>
              </div>
              
              {caseAData && (
                <>
                  <div className="aspect-square bg-black rounded-xl border border-slate-700 overflow-hidden relative">
                    <img 
                      src={getSliceUrl(caseAData.case_id, 'axial', 40, { showLiver: true, showTumor: true })} 
                      alt="Case A CT" 
                      className="w-full h-full object-cover opacity-80"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Liver Vol</span>
                      <span className="font-bold text-slate-200">{Math.round(caseAData.liver_volume_cm3)} cm³</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Tumor Vol</span>
                      <span className="font-bold text-amber-400">{Math.round(caseAData.tumor_volume_cm3)} cm³</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Tumor Burden</span>
                      <span className="font-bold text-rose-400">{(caseAData.tumor_burden_percent || 0).toFixed(2)}%</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Tumor Count</span>
                      <span className="font-bold text-slate-200">{caseAData.tumor_count}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Case B */}
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                 <span className="text-xs text-slate-500 uppercase block mb-1">Case B (Compare With)</span>
                 <select
                   value={caseBId}
                   onChange={(e) => setCaseBId(e.target.value)}
                   className="w-full bg-slate-950 border border-slate-700 hover:border-cyan-500 text-slate-200 font-bold text-lg rounded-lg px-3 py-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all cursor-pointer"
                 >
                   <option value="" disabled>Select a case to compare...</option>
                   {cases.filter(c => c.case_id !== selectedCaseId).map(c => (
                     <option key={c.case_id} value={c.case_id}>{c.case_id}</option>
                   ))}
                 </select>
              </div>

              {caseBData ? (
                <>
                  <div className="aspect-square bg-black rounded-xl border border-slate-700 overflow-hidden relative">
                    <img 
                      src={getSliceUrl(caseBData.case_id, 'axial', 40, { showLiver: true, showTumor: true })} 
                      alt="Case B CT" 
                      className="w-full h-full object-cover opacity-80"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Liver Vol</span>
                      <span className="font-bold text-slate-200">{Math.round(caseBData.liver_volume_cm3)} cm³</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Tumor Vol</span>
                      <span className="font-bold text-amber-400">{Math.round(caseBData.tumor_volume_cm3)} cm³</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Tumor Burden</span>
                      <span className="font-bold text-rose-400">{(caseBData.tumor_burden_percent || 0).toFixed(2)}%</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="block text-[10px] text-slate-500 uppercase">Tumor Count</span>
                      <span className="font-bold text-slate-200">{caseBData.tumor_count}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-xl bg-slate-900/30 p-8 text-center min-h-[300px]">
                  <GitCompare className="w-8 h-8 text-slate-600 mb-3" />
                  <p className="text-slate-400 text-sm">Select a case above to view side-by-side comparison.</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
