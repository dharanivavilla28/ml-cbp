import React, { useState, useEffect, useRef } from 'react';
import { Maximize, Layers, Image as ImageIcon } from 'lucide-react';
import { getSliceUrl, fetchVolumeInfo } from '../services/api';

export default function MedicalImageViewer({ caseId, structureStates }) {
  const [volumeInfo, setVolumeInfo] = useState(null);
  const [slices, setSlices] = useState({ axial: 0, coronal: 0, sagittal: 0 });
  const [windowSettings, setWindowSettings] = useState({ center: 60, width: 150 });

  useEffect(() => {
    if (!caseId) return;
    fetchVolumeInfo(caseId).then(info => {
      setVolumeInfo(info);
      setSlices({
        axial: Math.floor(info.axial_max / 2),
        coronal: Math.floor(info.coronal_max / 2),
        sagittal: Math.floor(info.sagittal_max / 2),
      });
    }).catch(err => console.error("Error fetching volume info:", err));
  }, [caseId]);

  if (!volumeInfo) {
    return (
      <div className="glass-panel p-6 mb-6 flex items-center justify-center h-64 text-slate-500">
        Loading Medical Image Viewer...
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
      <div className="flex flex-col bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
        <div className="flex justify-between items-center p-2 bg-slate-900 border-b border-slate-800 text-xs">
          <span className="font-bold text-slate-300 uppercase">{planeKey}</span>
          <span className="text-slate-500 font-mono">Slice: {currentSlice} / {maxSlice - 1}</span>
        </div>
        
        <div 
          className="relative flex-1 bg-black flex items-center justify-center overflow-hidden group min-h-[250px]"
          onWheel={handleWheel}
        >
          <img 
            src={url} 
            alt={`${planeKey} view`}
            className="max-w-full max-h-full object-contain"
            key={`${url}-${Date.now()}`} // to force update slightly or we can rely on cache
            style={{ width: '100%', height: '100%' }}
          />
          {/* Overlay text */}
          <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center bg-black/20">
            <span className="text-white bg-black/60 px-2 py-1 rounded text-xs">Scroll to navigate</span>
          </div>
        </div>

        <div className="p-3 bg-slate-900 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-500 uppercase">Slice</span>
            <input 
              type="range"
              min="0"
              max={maxSlice - 1}
              value={currentSlice}
              onChange={(e) => setSlices(prev => ({ ...prev, [planeKey]: parseInt(e.target.value) }))}
              className="flex-1"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="glass-panel p-6 mb-6">
      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-lg font-bold text-white uppercase tracking-wider font-heading flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-cyan-400" />
            Medical Image Viewer
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            2D Multiplanar Reconstruction (MPR) with real-time segmentation overlays.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {renderPlane('axial', volumeInfo.axial_max)}
        {renderPlane('coronal', volumeInfo.coronal_max)}
        {renderPlane('sagittal', volumeInfo.sagittal_max)}
      </div>
    </div>
  );
}
