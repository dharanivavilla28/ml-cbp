import React from 'react';
import { Database, CheckCircle2, FileText, Sliders, Cpu } from 'lucide-react';

export default function MetadataTab({ metadata, metrics }) {
  if (!metadata) return null;

  const steps = [
    { label: 'CT Scan Loading', status: metadata.has_ct, detail: `${metadata.dimensions_px?.join(' × ')} px` },
    { label: 'Liver Parenchyme Segmentation', status: metadata.has_liver, detail: `${metrics?.liver_volume_cm3 ?? 0} cm³` },
    { label: 'Tumor Lesion Segmentation', status: metadata.has_tumor, detail: `${metrics?.tumor_count ?? 0} lesion nodules` },
    { label: 'Hepatic Vessel Arborization', status: metadata.has_hepatic_vessels, detail: `${metrics?.hepatic_vessel_volume_cm3 ?? 0} cm³` },
    { label: 'Portal Vessel Arborization', status: metadata.has_portal_vessels, detail: `${metrics?.portal_vessel_volume_cm3 ?? 0} cm³` },
    { label: '3D Mesh Surface Marching Cubes', status: true, detail: 'Physical scaling applied' },
    { label: 'Patient Digital Twin Synthesis', status: true, detail: 'Phase 1 Complete' }
  ];

  return (
    <div className="glass-panel p-5 mt-6">
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
        <Database className="w-4 h-4 text-cyan-400" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">
          Case Metadata & Phase 1 Pipeline Status
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Technical Metadata Table */}
        <div className="space-y-3">
          <h4 className="font-semibold text-slate-300 uppercase tracking-wide text-[11px]">
            DICOM / NIfTI Volume Characteristics:
          </h4>
          <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800 space-y-2.5 font-mono">
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Patient / Case ID:</span>
              <span className="text-cyan-300 font-bold">{metadata.case_id}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Dataset Source:</span>
              <span className="text-slate-200">{metadata.dataset_source}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Voxel Spacing (mm):</span>
              <span className="text-slate-200">[{metadata.voxel_spacing_mm?.join(', ')}]</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Grid Dimensions (px):</span>
              <span className="text-slate-200">{metadata.dimensions_px?.join(' × ')}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Physical Origin (mm):</span>
              <span className="text-slate-200">[{metadata.origin?.map(o => o.toFixed(1)).join(', ')}]</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Processing Mode:</span>
              <span className="text-amber-400 font-semibold">{metadata.is_demo ? 'Local Demo Case' : 'TCIA Production'}</span>
            </div>
          </div>
        </div>

        {/* Pipeline Execution Checklist */}
        <div className="space-y-3">
          <h4 className="font-semibold text-slate-300 uppercase tracking-wide text-[11px]">
            Stage 1 Pipeline Verification Steps:
          </h4>
          <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800 space-y-2.5">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-center justify-between border-b border-slate-800/50 pb-2 last:border-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 ${step.status ? 'text-emerald-400' : 'text-slate-600'}`} />
                  <span className={step.status ? 'text-slate-200 font-medium' : 'text-slate-500'}>
                    {step.label}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {step.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
