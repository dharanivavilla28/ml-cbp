import React, { useState, useEffect } from 'react';
import { Layers, Image as ImageIcon, Sliders } from 'lucide-react';
import { getSliceUrl, fetchVolumeInfo } from '../services/api';

export default function MedicalImageViewer({ caseId, structureStates }) {
  const [volumeInfo, setVolumeInfo] = useState(null);
  const [slices, setSlices] = useState({ axial: 0, coronal: 0, sagittal: 0 });
  const [windowSettings, setWindowSettings] = useState({ center: 60, width: 150 });

  useEffect(() => {
    if (!caseId) return;
    fetchVolumeInfo(caseId)
      .then(info => {
        setVolumeInfo(info);
        setSlices({
          axial: Math.floor(info.axial_max / 2),
          coronal: Math.floor(info.coronal_max / 2),
          sagittal: Math.floor(info.sagittal_max / 2),
        });
      })
      .catch(err => console.error("Error fetching volume info:", err));
  }, [caseId]);

  if (!volumeInfo) {
    return (
      <div className="bg-white border border-slate-200 p-10 flex items-center justify-center h-64 text-slate-500 text-xs font-semibold rounded-xl shadow-xs">
        <div className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mr-3" />
        Loading Multi-Planar CT Slice Viewer...
      </div>
    );
  }

  const renderPlane = (planeKey, maxSlice) => {
    const currentSlice = slices[planeKey];
    
    const url = getSliceUrl(caseId, planeKey, currentSlice, {
      windowCenter: windowSettings.center,
      windowWidth: windowSettings.width,
      showLiver: structureStates.liver.visible,
      showTumor: structureStates.tumor.visible,
      showHepatic: structureStates.hepatic_vessels.visible,
      showPortal: structureStates.portal_vessels.visible,
    });

    const handleWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 1 : -1;
      setSlices(prev => ({
        ...prev,
        [planeKey]: Math.max(0, Math.min(maxSlice - 1, prev[planeKey] + delta))
      }));
    };

    return (
      <div className="flex flex-col bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-md">
        <div className="flex justify-between items-center p-2.5 bg-slate-900 border-b border-slate-800 text-xs">
          <span className="font-bold text-white uppercase font-heading tracking-wider">{planeKey} Plane</span>
          <span className="text-teal-400 font-mono text-[11px] font-semibold">
            Slice {currentSlice} / {maxSlice - 1}
          </span>
        </div>
        
        <div 
          className="relative flex-1 bg-black flex items-center justify-center overflow-hidden group min-h-[280px]"
          onWheel={handleWheel}
        >
          <img 
            src={url} 
            alt={`${planeKey} view`}
            className="max-w-full max-h-full object-contain"
            key={url}
            style={{ width: '100%', height: '100%' }}
          />
          <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center bg-black/40">
            <span className="text-white bg-slate-900/90 px-3 py-1 rounded text-[11px] font-medium border border-slate-700 shadow-sm">
              Scroll wheel to step slices
            </span>
          </div>
        </div>

        <div className="p-3 bg-slate-900 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Slice</span>
            <input 
              type="range"
              min="0"
              max={maxSlice - 1}
              value={currentSlice}
              onChange={(e) => setSlices(prev => ({ ...prev, [planeKey]: parseInt(e.target.value) }))}
              className="flex-1 accent-teal-400 cursor-pointer"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 font-heading">
            Multi-Planar Reformatted (MPR) CT Slices
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Synchronized axial, coronal, and sagittal viewports with active segmentation mask overlays.
          </p>
        </div>

        {/* Window Level Controls */}
        <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
            <Sliders className="w-3.5 h-3.5 text-teal-600" />
            <span>CT Window:</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-slate-500 font-mono">W: {windowSettings.width}</span>
            <span className="text-slate-300">|</span>
            <span className="text-[11px] text-slate-500 font-mono">C: {windowSettings.center}</span>
          </div>
        </div>
      </div>

      {/* 3 Orthogonal Planes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {renderPlane('axial', volumeInfo.axial_max)}
        {renderPlane('coronal', volumeInfo.coronal_max)}
        {renderPlane('sagittal', volumeInfo.sagittal_max)}
      </div>
    </div>
  );
}
