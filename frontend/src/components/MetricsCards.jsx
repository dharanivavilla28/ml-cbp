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
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col justify-between border-l-4 border-l-red-600">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Liver Volume</span>
          <Disc className="w-4 h-4 text-red-600" />
        </div>
        <div>
          <div className="text-2xl font-bold text-slate-900 font-heading">
            {liver_volume_cm3.toLocaleString()} <span className="text-sm font-normal text-slate-500">cm³</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Total Parenchyme Volume</p>
        </div>
      </div>

      {/* 2. Total Tumor Volume */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col justify-between border-l-4 border-l-amber-500">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Tumor Volume</span>
          <Target className="w-4 h-4 text-amber-600" />
        </div>
        <div>
          <div className="text-2xl font-bold text-amber-700 font-heading">
            {tumor_volume_cm3.toLocaleString()} <span className="text-sm font-normal text-slate-500">cm³</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Metastatic Lesion Total</p>
        </div>
      </div>

      {/* 3. Tumor Burden % */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col justify-between border-l-4 border-l-orange-500">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Tumor Burden</span>
          <Activity className="w-4 h-4 text-orange-600" />
        </div>
        <div>
          <div className="text-2xl font-bold text-orange-700 font-heading">
            {tumor_burden_percent} <span className="text-sm font-normal text-slate-500">%</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">100 × Tumor / Liver Volume</p>
        </div>
      </div>

      {/* 4. Tumor Count */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col justify-between border-l-4 border-l-purple-600">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Tumor Count</span>
          <Target className="w-4 h-4 text-purple-600" />
        </div>
        <div>
          <div className="text-2xl font-bold text-slate-900 font-heading">
            {tumor_count}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Distinct Segmented Foci</p>
        </div>
      </div>

      {/* 5. Vessel Proximity Margin */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col justify-between border-l-4 border-l-blue-600">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Surgical Margin</span>
          <GitFork className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <div className="text-2xl font-bold text-blue-800 font-heading">
            {closest_vessel_distance_mm !== null ? `${closest_vessel_distance_mm} mm` : 'Estimated'}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Min. Vascular Distance</p>
        </div>
      </div>
    </div>
  );
}
