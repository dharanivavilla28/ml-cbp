import React, { useState, useEffect } from 'react';
import { Camera, X, Maximize } from 'lucide-react';
import { getSliceUrl, fetchVolumeInfo } from '../services/api';

export default function ImageGallery({ caseId, structureStates }) {
  const [volumeInfo, setVolumeInfo] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    if (!caseId) return;
    fetchVolumeInfo(caseId).then(info => setVolumeInfo(info)).catch(console.error);
  }, [caseId]);

  if (!volumeInfo || !caseId) return null;

  const midAxial = Math.floor(volumeInfo.axial_max / 2);
  const midCoronal = Math.floor(volumeInfo.coronal_max / 2);
  const midSagittal = Math.floor(volumeInfo.sagittal_max / 2);

  const images = [
    {
      id: 'axial',
      label: 'Axial CT',
      url: getSliceUrl(caseId, 'axial', midAxial, { showLiver: false, showTumor: false, showHepatic: false, showPortal: false })
    },
    {
      id: 'axial_overlay',
      label: 'Axial Overlay',
      url: getSliceUrl(caseId, 'axial', midAxial, { 
        showLiver: structureStates.liver.visible, 
        showTumor: structureStates.tumor.visible,
        showHepatic: structureStates.hepatic_vessels.visible,
        showPortal: structureStates.portal_vessels.visible
      })
    },
    {
      id: 'coronal',
      label: 'Coronal',
      url: getSliceUrl(caseId, 'coronal', midCoronal, { showLiver: false, showTumor: false, showHepatic: false, showPortal: false })
    },
    {
      id: 'sagittal',
      label: 'Sagittal',
      url: getSliceUrl(caseId, 'sagittal', midSagittal, { showLiver: false, showTumor: false, showHepatic: false, showPortal: false })
    }
  ];

  return (
    <div className="glass-panel p-6 mb-6">
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
        <Camera className="w-5 h-5 text-cyan-400" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">
          Case Visualization Gallery
        </h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {images.map((img) => (
          <div 
            key={img.id}
            onClick={() => setSelectedImage(img)}
            className="group relative cursor-pointer rounded-xl overflow-hidden border border-slate-800 bg-black aspect-square"
          >
            <img 
              src={img.url} 
              alt={img.label} 
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-3">
              <span className="text-xs font-semibold text-white">{img.label}</span>
            </div>
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-slate-900/80 p-1.5 rounded-lg border border-slate-700">
                <Maximize className="w-3.5 h-3.5 text-cyan-400" />
              </div>
            </div>
          </div>
        ))}
        {/* Placeholder for 3D Twin Snapshot as we use live 3D view instead of static images on backend */}
        <div className="group relative rounded-xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center aspect-square opacity-60">
           <span className="text-xs font-semibold text-slate-500">3D Twin (Interactive)</span>
        </div>
      </div>

      {/* Modal viewer */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4 md:p-8">
          <div className="relative max-w-5xl w-full max-h-full flex flex-col items-center">
            <div className="flex justify-between items-center w-full mb-4">
              <h3 className="text-lg font-bold text-white">{selectedImage.label}</h3>
              <button 
                onClick={() => setSelectedImage(null)}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full flex-1 bg-black rounded-xl overflow-hidden border border-slate-700 flex items-center justify-center min-h-[50vh]">
              <img 
                src={selectedImage.url} 
                alt={selectedImage.label}
                className="max-w-full max-h-[80vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
