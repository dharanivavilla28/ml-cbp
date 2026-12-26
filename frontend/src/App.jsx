import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import CaseLibrary from './components/CaseLibrary';
import PatientSummary from './components/PatientSummary';
import MedicalImageViewer from './components/MedicalImageViewer';
import StructureControls from './components/StructureControls';
import ThreeViewport from './components/ThreeViewport';
import MetricsCards from './components/MetricsCards';
import StructureDetailModal from './components/StructureDetailModal';
import ImageGallery from './components/ImageGallery';
import DataProvenance from './components/DataProvenance';
import MetadataTab from './components/MetadataTab';
import CaseComparison from './components/CaseComparison';
import SurvivalAnalytics from './components/SurvivalAnalytics';
import SurgicalSimulator from './components/SurgicalSimulator';

import {
  fetchCases,
  fetchCaseDetails,
  triggerReconstruction
} from './services/api';

const DEFAULT_STRUCTURE_STATES = {
  liver: { visible: true, opacity: 0.35, wireframe: false },
  tumor: { visible: true, opacity: 0.95, wireframe: false },
  hepatic_vessels: { visible: true, opacity: 0.85, wireframe: false },
  portal_vessels: { visible: true, opacity: 0.85, wireframe: false }
};

export default function App() {
  const [cases, setCases] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [digitalTwin, setDigitalTwin] = useState(null);
  const [structureStates, setStructureStates] = useState(DEFAULT_STRUCTURE_STATES);
  const [selectedStructure, setSelectedStructure] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReconstructing, setIsReconstructing] = useState(false);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [activeTab, setActiveTab] = useState('twin'); // 'twin' | 'survival' | 'mpr' | 'cohort'
  const [error, setError] = useState(null);

  // 1. Initial cases discovery
  useEffect(() => {
    fetchCases()
      .then((data) => {
        setCases(data);
        if (data.length > 0) {
          setSelectedCaseId(data[0].case_id);
        }
      })
      .catch((err) => {
        console.error("Failed to load cases list:", err);
        setError("Could not connect to backend server. Make sure FastAPI server is running on port 8000.");
        setIsLoading(false);
      });
  }, []);

  // 2. Fetch selected case details
  useEffect(() => {
    if (!selectedCaseId) return;

    setIsLoading(true);
    setError(null);
    setSelectedStructure(null);

    fetchCaseDetails(selectedCaseId)
      .then((data) => {
        setDigitalTwin(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(`Failed to load case ${selectedCaseId}:`, err);
        setError(`Failed loading digital twin data for case '${selectedCaseId}'.`);
        setIsLoading(false);
      });
  }, [selectedCaseId]);

  // Handle structure state updates
  const handleToggleVisibility = (structKey) => {
    setStructureStates((prev) => ({
      ...prev,
      [structKey]: {
        ...prev[structKey],
        visible: !prev[structKey].visible
      }
    }));
  };

  const handleChangeOpacity = (structKey, newOpacity) => {
    setStructureStates((prev) => ({
      ...prev,
      [structKey]: {
        ...prev[structKey],
        opacity: newOpacity
      }
    }));
  };

  const handleToggleWireframe = (structKey) => {
    setStructureStates((prev) => ({
      ...prev,
      [structKey]: {
        ...prev[structKey],
        wireframe: !prev[structKey].wireframe
      }
    }));
  };

  // Reconstruct 3D Twin Trigger
  const handleReconstruct = async () => {
    if (!selectedCaseId) return;
    setIsReconstructing(true);
    try {
      await triggerReconstruction(selectedCaseId);
      const updated = await fetchCaseDetails(selectedCaseId);
      setDigitalTwin(updated);
    } catch (err) {
      console.error("Reconstruction error:", err);
      alert("Failed triggering 3D reconstruction pipeline.");
    } finally {
      setIsReconstructing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-4 md:p-6 max-w-[1600px] mx-auto">
      {/* 1. Header & Navigation */}
      <Navbar
        cases={cases}
        selectedCaseId={selectedCaseId}
        onSelectCase={setSelectedCaseId}
        onReconstruct={handleReconstruct}
        isReconstructing={isReconstructing}
        caseMetadata={digitalTwin?.metadata}
        isCompareMode={isCompareMode}
        onToggleCompare={() => setIsCompareMode(true)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      {isCompareMode && (
        <CaseComparison 
          cases={cases} 
          selectedCaseId={selectedCaseId} 
          onClose={() => setIsCompareMode(false)} 
        />
      )}

      {error ? (
        <div className="glass-panel p-8 text-center text-rose-400 border-rose-500/30">
          <h2 className="text-lg font-bold mb-2">Connection Error</h2>
          <p className="text-sm text-slate-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg"
          >
            Retry Connection
          </button>
        </div>
      ) : isLoading ? (
        <div className="glass-panel p-16 flex flex-col items-center justify-center text-slate-400">
           <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4"></div>
           <p className="text-sm font-medium text-slate-300">Synchronizing Patient Digital Twin Workstation...</p>
           <p className="text-xs text-slate-500 mt-1">Ingesting volumetric CT, segmentation masks &amp; 3D surface meshes</p>
        </div>
      ) : (
        <>
          {/* Always display patient summary bar */}
          <PatientSummary 
            caseId={selectedCaseId}
            metadata={digitalTwin?.metadata}
            metrics={digitalTwin?.metrics}
          />

          {/* TAB 1: 3D ANATOMICAL DIGITAL TWIN */}
          {activeTab === 'twin' && (
            <div className="space-y-6 animate-fadeIn">
              {/* 3D Viewport & Segmentation Overlay Controls */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1">
                  <StructureControls
                    structuresAvailable={digitalTwin?.structures_available || []}
                    structureStates={structureStates}
                    onToggleVisibility={handleToggleVisibility}
                    onChangeOpacity={handleChangeOpacity}
                    onToggleWireframe={handleToggleWireframe}
                    selectedStructure={selectedStructure}
                    onSelectStructure={setSelectedStructure}
                  />
                </div>
                
                <div className="lg:col-span-3">
                  <ThreeViewport
                    caseId={selectedCaseId}
                    structuresAvailable={digitalTwin?.structures_available || []}
                    structureStates={structureStates}
                    selectedStructure={selectedStructure}
                    onSelectStructure={setSelectedStructure}
                  />
                </div>
              </div>

              {/* Quantitative Metrics */}
              <MetricsCards metrics={digitalTwin?.metrics} />

              {/* Central Slice Snapshot Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MedicalImageViewer 
                  caseId={selectedCaseId}
                  structureStates={structureStates}
                />
                <ImageGallery 
                  caseId={selectedCaseId}
                  structureStates={structureStates}
                />
              </div>
            </div>
          )}

          {/* TAB 2: AI RADIOMICS & SURVIVAL ENGINE */}
          {activeTab === 'survival' && (
            <div className="animate-fadeIn">
              <SurvivalAnalytics />
            </div>
          )}

          {/* TAB 3: MULTI-SLICE CT WORKSTATION */}
          {activeTab === 'mpr' && (
            <div className="space-y-6 animate-fadeIn">
              <MedicalImageViewer 
                caseId={selectedCaseId}
                structureStates={structureStates}
              />
              <ImageGallery 
                caseId={selectedCaseId}
                structureStates={structureStates}
              />
            </div>
          )}

          {/* TAB 4: COHORT LIBRARY & VERIFICATION */}
          {activeTab === 'cohort' && (
            <div className="space-y-6 animate-fadeIn">
              <CaseLibrary 
                cases={cases}
                selectedCaseId={selectedCaseId}
                onSelectCase={setSelectedCaseId}
              />
              <DataProvenance metadata={digitalTwin?.metadata} />
              <MetadataTab
                metadata={digitalTwin?.metadata}
                metrics={digitalTwin?.metrics}
              />
            </div>
          )}

          {/* TAB 5: NON-DESTRUCTIVE VIRTUAL SURGERY PLANNING */}
          {activeTab === 'surgery' && (
            <SurgicalSimulator
              caseId={selectedCaseId}
              structuresAvailable={digitalTwin?.structures_available || []}
              structureStates={structureStates}
              digitalTwin={digitalTwin}
            />
          )}

          {/* Structure Inspection Modal */}
          <StructureDetailModal
            selectedStructure={selectedStructure}
            onClose={() => setSelectedStructure(null)}
            metrics={digitalTwin?.metrics}
            metadata={digitalTwin?.metadata}
          />

          {/* Workstation Footer & Scientific Prototype Disclaimer */}
          <footer className="mt-12 text-center text-xs text-slate-500 py-6 border-t border-slate-900/80">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <p className="font-semibold text-slate-300">
                Patient-Specific Digital Twin for Personalized Liver Surgery Planning — Phase 1 &amp; AI Prognostics
              </p>
            </div>
            <p className="text-[11px] text-slate-500 max-w-2xl mx-auto">
              Clinical Research Prototype. Volumetric measurements, anatomical proximities, and radiomic survival risk classifications are computational estimations developed for surgical research and academic demonstration.
            </p>
          </footer>
        </>
      )}
    </div>
  );
}
