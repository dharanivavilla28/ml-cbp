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
    <div className="glass-panel p-5 mt-4 border-l-4 border-l-cyan-400">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">
            Structure Inspection: <span className="text-cyan-400 capitalize">{struct.replace('_', ' ')}</span>
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Physical Volume */}
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <span className="text-slate-400 block mb-1 font-semibold">Physical Volume</span>
          <span className="text-lg font-bold text-cyan-300 font-heading">
            {volumeCm3.toLocaleString()} cm³
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">
            ({(volumeCm3 * 1000).toLocaleString()} mm³)
          </span>
        </div>

        {/* Voxel Resolution */}
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <span className="text-slate-400 block mb-1 font-semibold">Voxel Spacing (mm)</span>
          <span className="text-sm font-mono text-slate-200">
            [{metadata?.voxel_spacing_mm?.join(', ')}]
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">
            Dimensions: {metadata?.dimensions_px?.join(' × ')} px
          </span>
        </div>

        {/* Proximity / Margin */}
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <span className="text-slate-400 block mb-1 font-semibold">Closest Vessel Margin</span>
          <span className="text-sm font-bold text-amber-400 font-heading">
            {metrics.closest_vessel_distance_mm !== null ? `${metrics.closest_vessel_distance_mm} mm` : 'N/A'}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5 italic">
            Geometric distance estimate — research prototype.
          </span>
        </div>
      </div>

      {/* Individual Tumor Breakdown */}
      {isTumor && metrics.individual_tumors && metrics.individual_tumors.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-800">
          <h4 className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
            Individual Tumor Nodules Breakdown ({metrics.individual_tumors.length}):
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {metrics.individual_tumors.map((t) => (
              <div key={t.tumor_id} className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-amber-400 font-heading">Lesion Nodule #{t.tumor_id}</span>
                  <span className="font-mono text-cyan-300 font-semibold">{t.volume_cm3} cm³</span>
                </div>
                <div className="text-[11px] text-slate-400 space-y-0.5">
                  <div>Centroid: ({t.centroid.x.toFixed(1)}, {t.centroid.y.toFixed(1)}, {t.centroid.z.toFixed(1)}) mm</div>
                  <div>Hepatic Vein Dist: <span className="text-slate-200">{t.closest_hepatic_distance_mm ?? 'N/A'} mm</span></div>
                  <div>Portal Vein Dist: <span className="text-slate-200">{t.closest_portal_distance_mm ?? 'N/A'} mm</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
