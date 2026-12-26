import React from 'react';
import { Activity, Database, RefreshCw, ShieldAlert, GitCompare, Cpu, Layers, Box, Scissors } from 'lucide-react';

export default function Navbar({
  cases,
  selectedCaseId,
  onSelectCase,
  onReconstruct,
  isReconstructing,
  caseMetadata,
  isCompareMode,
  onToggleCompare,
  activeTab,
  onSelectTab
}) {
  return (
    <header className="glass-panel border-b border-slate-800/80 px-6 py-4 flex flex-col gap-4 mb-6 shadow-xl">
      {/* Top Row: Brand & System Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Brand & Stage Identifier */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 via-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Activity className="w-6 h-6 text-slate-950 font-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white font-heading">
                Patient-Specific Liver Digital Twin
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-cyan-950 text-cyan-300 border border-cyan-800/60 uppercase">
                Phase 1 + AI Prognostics
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Personalized 3D Anatomical Twin &amp; Radiomics Survival Prognostication Workstation
            </p>
          </div>
        </div>

        {/* Case Selector & Global Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Dataset Source Badge */}
          {caseMetadata?.is_demo ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-800/50 text-amber-300 text-xs font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>SYNTHETIC DEMO</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-cyan-400 text-xs font-semibold">
              <Database className="w-3.5 h-3.5" />
              <span>TCIA CRLM COHORT</span>
            </div>
          )}

          {/* Patient Case Dropdown */}
          <div className="relative">
            <select
              value={selectedCaseId}
              onChange={(e) => onSelectCase(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 hover:border-cyan-500 text-slate-100 text-xs font-semibold rounded-xl px-3.5 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all cursor-pointer shadow-sm"
            >
              {cases.map((c) => (
                <option key={c.case_id} value={c.case_id}>
                  Patient: {c.case_id} {c.is_demo ? '(Demo)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Compare Mode Button */}
          <button
            onClick={onToggleCompare}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-purple-500/50 text-slate-200 font-semibold text-xs tracking-wide transition-all shadow-sm"
          >
            <GitCompare className="w-3.5 h-3.5 text-purple-400" />
            <span>Compare</span>
          </button>

          {/* Trigger 3D Reconstruction Button */}
          <button
            onClick={onReconstruct}
            disabled={isReconstructing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-bold text-xs tracking-wide uppercase transition-all shadow-md shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReconstructing ? 'animate-spin' : ''}`} />
            <span>{isReconstructing ? 'Rebuilding Twin...' : 'Reconstruct 3D Mesh'}</span>
          </button>
        </div>
      </div>

      {/* Workstation Mode Tabs */}
      <div className="flex items-center overflow-x-auto gap-2 pt-2 border-t border-white/5 scrollbar-none">
        <button
          onClick={() => onSelectTab('twin')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'twin'
              ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-500/10'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <Box className="w-4 h-4" />
          <span>3D Anatomical Digital Twin</span>
        </button>

        <button
          onClick={() => onSelectTab('survival')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all relative ${
            activeTab === 'survival'
              ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-500/10'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <Cpu className="w-4 h-4 text-purple-400" />
          <span>AI Survival &amp; Radiomics Engine</span>
          <span className="px-1.5 py-0.2 bg-purple-500 text-slate-950 text-[9px] font-black rounded uppercase">
            16 Models
          </span>
        </button>

        <button
          onClick={() => onSelectTab('mpr')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'mpr'
              ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-500/10'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Multi-Slice CT Workstation</span>
        </button>

        <button
          onClick={() => onSelectTab('surgery')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'surgery'
              ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-500/10'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <Scissors className="w-4 h-4" />
          <span>Surgical Simulator</span>
        </button>

        <button
          onClick={() => onSelectTab('cohort')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'cohort'
              ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-500/10'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Cohort Library &amp; Verification</span>
        </button>
      </div>
    </header>
  );
}
