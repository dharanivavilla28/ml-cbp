import React from 'react';
import { Target, Info, X, Compass, Box, ShieldAlert } from 'lucide-react';

export default function StructureDetailModal({
  selectedStructure,
  onClose,
  metrics,
  metadata
}) {
  if (!selectedStructure || !metrics) return null;

  const struct = selectedStructure;
  const isTumor = struct === 'tumor';

  // Extract structure stats
  let volumeCm3 = 0;
  if (struct === 'liver') volumeCm3 = metrics.liver_volume_cm3;
  else if (struct === 'tumor') volumeCm3 = metrics.tumor_volume_cm3;
  else if (struct === 'hepatic_vessels') volumeCm3 = metrics.hepatic_vessel_volume_cm3;
  else if (struct === 'portal_vessels') volumeCm3 = metrics.portal_vessel_volume_cm3;

  return (
    <div className="bg-white border border-slate-200 p-5 mt-4 rounded-xl shadow-xs border-l-4 border-l-teal-600">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-teal-600" />
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-heading">
            Structure Inspection: <span className="text-teal-700 capitalize">{struct.replace('_', ' ')}</span>
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 p-1 rounded-md hover:bg-slate-100 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Physical Volume */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
          <span className="text-slate-500 block mb-1 font-semibold">Physical Volume</span>
          <span className="text-lg font-bold text-teal-700 font-heading">
            {volumeCm3.toLocaleString()} cm³
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">
            ({(volumeCm3 * 1000).toLocaleString()} mm³)
          </span>
        </div>

        {/* Voxel Resolution */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
          <span className="text-slate-500 block mb-1 font-semibold">Voxel Spacing (mm)</span>
          <span className="text-sm font-mono text-slate-800 font-bold">
            [{metadata?.voxel_spacing_mm?.join(', ')}]
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">
            Dimensions: {metadata?.dimensions_px?.join(' × ')} px
          </span>
        </div>

        {/* Contextual Metric */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
          <span className="text-slate-500 block mb-1 font-semibold">
            {isTumor ? 'Tumor Burden' : 'Vascular Proximity'}
          </span>
          <span className="text-lg font-bold text-slate-900 font-heading">
            {isTumor ? `${metrics.tumor_burden_percent}%` : `${metrics.closest_vessel_distance_mm || 'Est.'} mm`}
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">
            {isTumor ? 'Parenchymal lesion fraction' : 'Min. surgical clearance'}
          </span>
        </div>
      </div>
    </div>
  );
}
