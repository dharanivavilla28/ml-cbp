import React from 'react';
import { Activity, Database, Check, AlertTriangle, AlertCircle } from 'lucide-react';

export default function PatientSummary({ caseId, metadata, metrics }) {
  if (!caseId || !metadata || !metrics) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      {/* Patient Anatomical Summary */}
      <div className="md:col-span-2 glass-panel p-6">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
          <Activity className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">
            Patient Anatomical Summary
          </h3>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Case ID</span>
            <span className="text-sm font-bold text-white">{caseId}</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Dataset</span>
            <span className="text-sm font-bold text-white truncate" title={metadata.dataset_source}>
              {metadata.dataset_source.split(' ')[0]}
            </span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Liver Volume</span>
            <span className="text-sm font-bold text-white">{Math.round(metrics.liver_volume_cm3 || 0)} cm³</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Tumor Volume</span>
            <span className="text-sm font-bold text-amber-400">{Math.round(metrics.tumor_volume_cm3 || 0)} cm³</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Tumor Burden</span>
            <span className="text-sm font-bold text-rose-400">{(metrics.tumor_burden_percent || 0).toFixed(2)}%</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Tumor Count</span>
            <span className="text-sm font-bold text-white">{metrics.tumor_count || 0}</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Hepatic Vessels</span>
            <span className="text-sm font-bold text-blue-400">{Math.round(metrics.hepatic_vessel_volume_cm3 || 0)} cm³</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 uppercase">Portal Vessels</span>
            <span className="text-sm font-bold text-purple-400">{Math.round(metrics.portal_vessel_volume_cm3 || 0)} cm³</span>
          </div>
          {metrics.closest_vessel_distance_mm !== null && metrics.closest_vessel_distance_mm !== undefined && (
            <div className="col-span-2 mt-2 pt-2 border-t border-slate-800">
              <span className="block text-[10px] text-slate-500 uppercase">Closest Vessel Distance</span>
              <span className="text-sm font-bold text-cyan-300">{metrics.closest_vessel_distance_mm.toFixed(1)} mm</span>
            </div>
          )}
        </div>
      </div>

      {/* Data Quality / Availability */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
          <Database className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">
            Data Quality
          </h3>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            {metadata.has_ct ? <Check className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
            <span className={metadata.has_ct ? 'text-slate-300' : 'text-amber-500 font-semibold'}>
              {metadata.has_ct ? 'CT Available' : 'CT Unavailable'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {metadata.has_liver ? <Check className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
            <span className={metadata.has_liver ? 'text-slate-300' : 'text-amber-500 font-semibold'}>
              {metadata.has_liver ? 'Liver segmentation' : 'Liver segmentation unavailable'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {metadata.has_tumor ? <Check className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
            <span className={metadata.has_tumor ? 'text-slate-300' : 'text-amber-500 font-semibold'}>
              {metadata.has_tumor ? 'Tumor segmentation' : 'Tumor segmentation unavailable'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {metadata.has_hepatic_vessels ? <Check className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
            <span className={metadata.has_hepatic_vessels ? 'text-slate-300' : 'text-amber-500 font-semibold'}>
              {metadata.has_hepatic_vessels ? 'Hepatic vessel segmentation' : 'Hepatic vessel segmentation unavailable'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {metadata.has_portal_vessels ? <Check className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
            <span className={metadata.has_portal_vessels ? 'text-slate-300' : 'text-amber-500 font-semibold'}>
              {metadata.has_portal_vessels ? 'Portal vessel segmentation' : 'Portal vessel segmentation unavailable'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
