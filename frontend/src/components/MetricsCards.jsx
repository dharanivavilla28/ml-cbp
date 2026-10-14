import React from 'react';
import { Activity, Target, Disc, GitFork, Info } from 'lucide-react';

export default function MetricsCards({ metrics }) {
  if (!metrics) return null;

  const {
    liver_volume_cm3 = 0,
    tumor_volume_cm3 = 0,
    tumor_burden_percent = 0,
    tumor_count = 0,
    hepatic_vessel_volume_cm3 = 0,
    portal_vessel_volume_cm3 = 0,
    closest_vessel_distance_mm = null,
    disclaimer = ""
  } = metrics;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {/* 1. Total Liver Volume */}
      <div className="glass-panel p-4 flex flex-col justify-between border-l-4 border-l-red-500">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Liver Volume</span>
          <Disc className="w-4 h-4 text-red-400" />
        </div>
        <div>
          <div className="text-2xl font-bold text-white font-heading">
            {liver_volume_cm3.toLocaleString()} <span className="text-sm font-normal text-slate-400">cm³</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Total Parenchyme Volume</p>
        </div>
      </div>

      {/* 2. Total Tumor Volume */}
      <div className="glass-panel p-4 flex flex-col justify-between border-l-4 border-l-amber-500">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Tumor Volume</span>
          <Target className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <div className="text-2xl font-bold text-amber-400 font-heading">
            {tumor_volume_cm3.toLocaleString()} <span className="text-sm font-normal text-slate-400">cm³</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Metastatic Lesion Total</p>
        </div>
      </div>

      {/* 3. Tumor Burden % */}
      <div className="glass-panel p-4 flex flex-col justify-between border-l-4 border-l-rose-500">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Tumor Burden</span>
          <Activity className="w-4 h-4 text-rose-400" />
        </div>
        <div>
          <div className="text-2xl font-bold text-rose-400 font-heading">
            {tumor_burden_percent} <span className="text-sm font-normal text-slate-400">%</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">100 × Tumor / Liver Volume</p>
        </div>
      </div>

      {/* 4. Tumor Count */}
      <div className="glass-panel p-4 flex flex-col justify-between border-l-4 border-l-purple-500">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Tumor Count</span>
          <Target className="w-4 h-4 text-purple-400" />
        </div>
        <div>
          <div className="text-2xl font-bold text-white font-heading">
            {tumor_count}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Distinct Lesion Nodules</p>
        </div>
      </div>

      {/* 5. Vessel Metrics & Proximity */}
      <div className="glass-panel p-4 flex flex-col justify-between border-l-4 border-l-cyan-500">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Vessel Volumes</span>
          <GitFork className="w-4 h-4 text-cyan-400" />
        </div>
        <div>
          <div className="flex items-baseline gap-3">
            <div>
              <span className="text-xs text-slate-400 block">Hepatic</span>
              <span className="text-sm font-bold text-blue-400">{hepatic_vessel_volume_cm3} cm³</span>
            </div>
            <div className="border-l border-slate-700 pl-3">
              <span className="text-xs text-slate-400 block">Portal</span>
              <span className="text-sm font-bold text-purple-400">{portal_vessel_volume_cm3} cm³</span>
            </div>
          </div>
          {closest_vessel_distance_mm !== null && (
            <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Closest Margin:</span>
              <span className="font-semibold text-cyan-300">{closest_vessel_distance_mm} mm</span>
            </div>
          )}
        </div>
      </div>

      {/* Margin Disclaimer Banner */}
      <div className="col-span-full px-4 py-2 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-xs text-slate-400">
        <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />
        <span>
          <strong>Geometric distance estimate — research prototype.</strong> Anatomical volume calculations account for physical voxel spacing ($mm^3$).
        </span>
      </div>
    </div>
  );
}
