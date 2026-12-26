import React, { useState } from 'react';
import { 
  Box, 
  Layers, 
  Image as ImageIcon, 
  GitCompare, 
  RefreshCw, 
  Database, 
  AlertTriangle,
  Info,
  Maximize2
} from 'lucide-react';

import ThreeViewport from './ThreeViewport';
import StructureControls from './StructureControls';
import MetricsCards from './MetricsCards';
import MedicalImageViewer from './MedicalImageViewer';
import CaseComparison from './CaseComparison';
import StructureDetailModal from './StructureDetailModal';

export default function ImagingWorkspace({
  cases,
  selectedCaseId,
  onSelectCase,
  digitalTwin,
  structureStates,
  onToggleVisibility,
  onChangeOpacity,
  onToggleWireframe,
  selectedStructure,
  onSelectStructure,
  onCloseStructureModal,
  isReconstructing,
  onReconstruct,
  isLoading
}) {
  const [workspaceMode, setWorkspaceMode] = useState('3d_twin'); // '3d_twin' | 'mpr_slices'
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const structuresAvailable = digitalTwin?.metadata?.structures_available || [
    'liver',
    'tumor',
    'hepatic_vessels',
    'portal_vessels'
  ];

  const caseMetadata = digitalTwin?.metadata;
  const metrics = digitalTwin?.metrics;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      {/* Top Case Bar & Workstation Controls */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Patient Selector & Source */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Patient Case:</span>
            <select
              value={selectedCaseId}
              onChange={(e) => onSelectCase(e.target.value)}
              className="bg-white border border-slate-300 hover:border-teal-500 text-slate-900 font-mono text-xs font-bold rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-colors cursor-pointer"
            >
              {cases.map((c) => (
                <option key={c.case_id} value={c.case_id}>
                  {c.case_id} {c.is_demo ? '(Research Demo)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Dataset Source Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-semibold text-sky-800">
            <Database className="w-3.5 h-3.5 text-sky-600" />
            <span>TCIA CRLM Cohort (Colorectal Liver Metastases)</span>
          </div>
        </div>

        {/* Right: Mode Switcher & Reconstruct Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setWorkspaceMode('3d_twin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                workspaceMode === '3d_twin'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Anatomical Twin</span>
            </button>
            <button
              onClick={() => setWorkspaceMode('mpr_slices')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                workspaceMode === 'mpr_slices'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Multi-Planar CT Slices</span>
            </button>
          </div>

          <button
            onClick={() => setIsCompareOpen(true)}
            className="btn-secondary px-3.5 py-1.5 text-xs text-slate-700 bg-white border-slate-300"
          >
            <GitCompare className="w-3.5 h-3.5 text-purple-600" />
            <span>Compare Cases</span>
          </button>

          <button
            onClick={onReconstruct}
            disabled={isReconstructing}
            className="btn-primary px-3.5 py-1.5 text-xs"
            title="Triggers dynamic marching cubes surface mesh generation"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReconstructing ? 'animate-spin' : ''}`} />
            <span>{isReconstructing ? 'Rebuilding...' : 'Reconstruct Mesh'}</span>
          </button>
        </div>
      </div>

      {/* Distinction Reminder Banner */}
      <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-teal-600 flex-shrink-0" />
          <span>
            <strong className="text-slate-900">Pathology Specification: </strong>
            These imaging cases present colorectal liver metastases (CRLM) for surgical resection planning and margin proximity analysis.
          </span>
        </div>
        <span className="text-slate-500 font-mono text-[11px] hidden sm:inline">
          Format: NIfTI 3D / Trimesh GLB
        </span>
      </div>

      {/* Quantitative Metrics Cards */}
      {metrics && (
        <MetricsCards 
          metrics={metrics} 
          onSelectStructure={onSelectStructure} 
        />
      )}

      {/* Main Workspace Body: 3D Twin View or 2D MPR Slices */}
      {workspaceMode === '3d_twin' ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Structure Controls */}
          <div className="lg:col-span-1">
            <StructureControls
              structuresAvailable={structuresAvailable}
              structureStates={structureStates}
              onToggleVisibility={onToggleVisibility}
              onChangeOpacity={onChangeOpacity}
              onToggleWireframe={onToggleWireframe}
              selectedStructure={selectedStructure}
              onSelectStructure={onSelectStructure}
            />
          </div>

          {/* Right: Three.js Viewport */}
          <div className="lg:col-span-3">
            <ThreeViewport
              caseId={selectedCaseId}
              structuresAvailable={structuresAvailable}
              structureStates={structureStates}
              onSelectStructure={onSelectStructure}
              selectedStructure={selectedStructure}
            />
          </div>
        </div>
      ) : (
        /* Multi-Planar CT Slice View */
        <MedicalImageViewer
          caseId={selectedCaseId}
          structureStates={structureStates}
        />
      )}

      {/* Structure Detail Modal (if a structure card or mesh was clicked) */}
      {selectedStructure && (
        <StructureDetailModal
          structure={selectedStructure}
          metrics={metrics}
          metadata={caseMetadata}
          onClose={onCloseStructureModal}
        />
      )}

      {/* Case Comparison Modal */}
      {isCompareOpen && (
        <CaseComparison
          currentCaseId={selectedCaseId}
          cases={cases}
          onClose={() => setIsCompareOpen(false)}
        />
      )}
    </div>
  );
}
