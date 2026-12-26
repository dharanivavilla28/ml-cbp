import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Overview from './components/Overview';
import ImagingWorkspace from './components/ImagingWorkspace';
import ClinicalPrediction from './components/ClinicalPrediction';
import ModelEvaluation from './components/ModelEvaluation';
import ResearchMethods from './components/ResearchMethods';
import SurgicalSimulator from './components/SurgicalSimulator';

import {
  fetchCases,
  fetchCaseDetails,
  triggerReconstruction,
  fetchSystemHealth
} from './services/api';

const DEFAULT_STRUCTURE_STATES = {
  liver: { visible: true, opacity: 0.35, wireframe: false },
  tumor: { visible: true, opacity: 0.95, wireframe: false },
  hepatic_vessels: { visible: true, opacity: 0.85, wireframe: false },
  portal_vessels: { visible: true, opacity: 0.85, wireframe: false }
};

export default function App() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'imaging' | 'clinical' | 'evaluation' | 'methods' | 'surgery'
  const [systemHealth, setSystemHealth] = useState(null);
  const [cases, setCases] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [digitalTwin, setDigitalTwin] = useState(null);
  const [structureStates, setStructureStates] = useState(DEFAULT_STRUCTURE_STATES);
  const [selectedStructure, setSelectedStructure] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReconstructing, setIsReconstructing] = useState(false);
  const [error, setError] = useState(null);

  // 1. Initial health and cases discovery
  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      fetchSystemHealth().catch((err) => {
        console.warn("Health check unreachable:", err);
        return { status: "offline" };
      }),
      fetchCases().catch((err) => {
        console.error("Failed loading cases:", err);
        return [];
      })
    ]).then(([healthData, casesData]) => {
      setSystemHealth(healthData);
      setCases(casesData);
      if (casesData.length > 0) {
        setSelectedCaseId(casesData[0].case_id);
      }
      setIsLoading(false);
    });
  }, []);

  // 2. Fetch selected case details when selectedCaseId changes
  useEffect(() => {
    if (!selectedCaseId) return;

    fetchCaseDetails(selectedCaseId)
      .then((data) => {
        setDigitalTwin(data);
      })
      .catch((err) => {
        console.error(`Failed loading case ${selectedCaseId}:`, err);
        setError(`Failed loading data for case '${selectedCaseId}'.`);
      });
  }, [selectedCaseId]);

  // Structure control handlers
  const handleToggleVisibility = (structKey) => {
    setStructureStates((prev) => ({
      ...prev,
      [structKey]: {
        ...prev[structKey],
        visible: !prev[structKey]?.visible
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
        wireframe: !prev[structKey]?.wireframe
      }
    }));
  };

  // Trigger dynamic reconstruction
  const handleReconstruct = () => {
    if (!selectedCaseId || isReconstructing) return;
    setIsReconstructing(true);
    triggerReconstruction(selectedCaseId)
      .then((updatedMetrics) => {
        setDigitalTwin((prev) => ({
          ...prev,
          metrics: updatedMetrics
        }));
        setIsReconstructing(false);
      })
      .catch((err) => {
        console.error("Reconstruction failed:", err);
        alert(`Reconstruction failed: ${err.message}`);
        setIsReconstructing(false);
      });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-teal-500 selection:text-white">
      <div className="max-w-[1536px] mx-auto px-4 py-4 sm:px-6 sm:py-6">
        {/* Navigation & App Header */}
        <Navbar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          systemHealth={systemHealth}
        />

        {/* Global Error Notice (if any) */}
        {error && (
          <div className="p-4 mb-6 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex justify-between items-center shadow-xs">
            <span>{error}</span>
            <button 
              onClick={() => setError(null)}
              className="text-red-700 hover:text-red-950 font-bold ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dynamic Page Views */}
        <main>
          {activeTab === 'overview' && (
            <Overview
              systemHealth={systemHealth}
              casesCount={cases.length}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'imaging' && (
            <ImagingWorkspace
              cases={cases}
              selectedCaseId={selectedCaseId}
              onSelectCase={setSelectedCaseId}
              digitalTwin={digitalTwin}
              structureStates={structureStates}
              onToggleVisibility={handleToggleVisibility}
              onChangeOpacity={handleChangeOpacity}
              onToggleWireframe={handleToggleWireframe}
              selectedStructure={selectedStructure}
              onSelectStructure={setSelectedStructure}
              onCloseStructureModal={() => setSelectedStructure(null)}
              isReconstructing={isReconstructing}
              onReconstruct={handleReconstruct}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'clinical' && (
            <ClinicalPrediction
              onNavigateToEvaluation={() => setActiveTab('evaluation')}
            />
          )}

          {activeTab === 'evaluation' && (
            <ModelEvaluation />
          )}

          {activeTab === 'methods' && (
            <ResearchMethods />
          )}

          {activeTab === 'surgery' && (
            <SurgicalSimulator
              caseId={selectedCaseId}
              structuresAvailable={digitalTwin?.structures_available || []}
              structureStates={structureStates}
              digitalTwin={digitalTwin}
            />
          )}
        </main>
      </div>
    </div>
  );
}
