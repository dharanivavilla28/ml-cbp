import React, { useState, useEffect } from 'react';
import { GitCompare, X, Activity } from 'lucide-react';
import { getSliceUrl } from '../services/api';

export default function CaseComparison({ cases, selectedCaseId, currentCaseId, onClose }) {
  const activeCaseId = selectedCaseId || currentCaseId;
  const [caseBId, setCaseBId] = useState('');
  const [caseAData, setCaseAData] = useState(null);
  const [caseBData, setCaseBData] = useState(null);

  useEffect(() => {
    // caseA is always the currently selected case
    const ca = cases.find(c => c.case_id === activeCaseId);
    setCaseAData(ca);
  }, [activeCaseId, cases]);

  useEffect(() => {
    if (caseBId) {
      const cb = cases.find(c => c.case_id === caseBId);
      setCaseBData(cb);
    } else {
      setCaseBData(null);
    }
  }, [caseBId, cases]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 md:p-8 overflow-y-auto">
      <div className="relative max-w-6xl w-full bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2 text-slate-900">
            <GitCompare className="w-5 h-5 text-teal-600" />
            <h2 className="text-lg font-bold uppercase tracking-wider font-heading">
              Case Comparison Mode
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Case A */}
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-xs text-slate-500 uppercase block mb-1 font-semibold">Case A (Current)</span>
                <h3 className="text-xl font-bold text-slate-900">{caseAData?.case_id}</h3>
              </div>
              
              {caseAData && (
                <>
                  <div className="aspect-square bg-black rounded-xl border border-slate-800 overflow-hidden relative">
                    <img 
                      src={getSliceUrl(caseAData.case_id, 'axial', 40, { showLiver: true, showTumor: true })} 
                      alt="Case A Preview"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-900/80 text-[10px] text-white font-mono">
                      Axial Slice 40 (Liver + Tumor)
                    </div>
                  </div>

                  {/* Volumetric Metrics Summary */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Liver Parenchyma Volume:</span>
                      <span className="font-mono text-slate-900 font-bold">{caseAData.metrics?.liver_volume_cm3?.toLocaleString()} cm³</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Tumor Volume:</span>
                      <span className="font-mono text-amber-700 font-bold">{caseAData.metrics?.tumor_volume_cm3?.toLocaleString()} cm³</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tumor Burden:</span>
                      <span className="font-mono text-red-700 font-bold">{caseAData.metrics?.tumor_burden_percent}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Distinct Tumors:</span>
                      <span className="font-mono text-slate-900 font-bold">{caseAData.metrics?.tumor_count}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Case B */}
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-xs text-slate-500 uppercase block mb-1 font-semibold">Case B (Comparison Target)</span>
                <select
                  value={caseBId}
                  onChange={(e) => setCaseBId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600 font-semibold cursor-pointer"
                >
                  <option value="">Select a case to compare...</option>
                  {cases.filter(c => c.case_id !== activeCaseId).map(c => (
                    <option key={c.case_id} value={c.case_id}>
                      {c.case_id} {c.is_demo ? '(Demo)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {caseBData ? (
                <>
                  <div className="aspect-square bg-black rounded-xl border border-slate-800 overflow-hidden relative">
                    <img 
                      src={getSliceUrl(caseBData.case_id, 'axial', 40, { showLiver: true, showTumor: true })} 
                      alt="Case B Preview"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-900/80 text-[10px] text-white font-mono">
                      Axial Slice 40 (Liver + Tumor)
                    </div>
                  </div>

                  {/* Volumetric Metrics Summary */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Liver Parenchyma Volume:</span>
                      <span className="font-mono text-slate-900 font-bold">{caseBData.metrics?.liver_volume_cm3?.toLocaleString()} cm³</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Tumor Volume:</span>
                      <span className="font-mono text-amber-700 font-bold">{caseBData.metrics?.tumor_volume_cm3?.toLocaleString()} cm³</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tumor Burden:</span>
                      <span className="font-mono text-red-700 font-bold">{caseBData.metrics?.tumor_burden_percent}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Distinct Tumors:</span>
                      <span className="font-mono text-slate-900 font-bold">{caseBData.metrics?.tumor_count}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="aspect-square bg-slate-50 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-xs p-6 text-center">
                  <Activity className="w-8 h-8 text-slate-300 mb-2" />
                  Select a comparison case from the dropdown above to display side-by-side radiological and volumetric metrics.
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
