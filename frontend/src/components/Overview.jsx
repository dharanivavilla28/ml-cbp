import React from 'react';
import { 
  Activity, 
  Layers, 
  Cpu, 
  BarChart3, 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowRight, 
  Database,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export default function Overview({ 
  systemHealth, 
  casesCount, 
  onNavigate 
}) {
  const clinicalReady = systemHealth?.modules?.clinical_prediction?.status === 'ready';
  const imagingReady = systemHealth?.modules?.imaging?.status === 'ready';

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      {/* Platform Title Banner */}
      <div className="bg-white border border-slate-200 p-8 rounded-xl shadow-xs relative overflow-hidden">
        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-4">
            <Activity className="w-3.5 h-3.5 text-teal-600" />
            <span>CLINICAL &amp; IMAGING INTELLIGENCE PLATFORM</span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight font-heading mb-3">
            LIVERINTEL
          </h1>
          <p className="text-slate-600 text-base leading-relaxed mb-6">
            An integrated academic research workstation pairing interactive 3D anatomical digital twins from preoperative CT scans with an audited 49-feature clinical machine learning pipeline for hepatocellular carcinoma survival research.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => onNavigate('imaging')}
              className="btn-primary"
            >
              <span>Explore Imaging Workspace</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
            <button
              onClick={() => onNavigate('clinical')}
              className="btn-secondary"
            >
              <span>Run Clinical Prediction</span>
              <ArrowRight className="w-4 h-4 ml-1 text-teal-600" />
            </button>
          </div>
        </div>

        {/* Subtle decorative background accent */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 bg-gradient-to-l from-teal-50/40 to-transparent pointer-events-none" />
      </div>

      {/* Critical Scientific Provenance Disclaimer */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3.5 shadow-xs">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-relaxed">
          <span className="font-bold text-amber-800 uppercase tracking-wider block mb-1">
            Research Architecture &amp; Data Source Distinction Notice
          </span>
          This platform pairs two independent, complementary research workflows. 
          The <strong className="text-slate-900">Imaging Workspace</strong> visualizes preoperative CT volumes and 3D surface meshes from the <strong className="text-teal-700">TCIA Colorectal Liver Metastases (CRLM)</strong> cohort and 3D-IRCADb-01.
          The <strong className="text-slate-900">Clinical Prediction Pipeline</strong> evaluates one-year survival using 49 laboratory and demographic features from the <strong className="text-teal-700">UCI HCC Survival</strong> dataset (N=165).
          These datasets are strictly distinct and non-paired; imaging meshes do not generate clinical laboratory features, and clinical models do not process CT pixels directly.
        </div>
      </div>

      {/* Verified System Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            <span>CT CASES LOADED</span>
            <Database className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-heading">
            {casesCount || 2} Active Cases
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">
            TCIA CRLM &amp; 3D-IRCADb Cohort
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-emerald-700 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Volumetric CT + Ground Truth Masks</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            <span>3D ANATOMICAL TWINS</span>
            <Layers className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-heading">
            4 Structures
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">
            Liver, Tumors, Hepatic &amp; Portal Veins
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-teal-700 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
            <span>Interactive GLB Surface Meshes</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            <span>CLINICAL HCC COHORT</span>
            <Cpu className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-heading">
            165 Patients
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">
            132 Development / 33 Reserved Holdout
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-emerald-700 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>49 Documented Clinical Features</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            <span>SELECTED ML MODEL</span>
            <BarChart3 className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-heading">
            Random Forest
          </div>
          <div className="text-[11px] text-slate-600 mt-1 font-medium">
            Holdout ROC-AUC: <strong className="text-teal-700">0.8538</strong> | Acc: 81.8%
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-teal-700 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
            <span>Wilson 95% CI: 65.6%–91.4%</span>
          </div>
        </div>
      </div>

      {/* Two Workflows Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workflow A: Imaging */}
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-1 rounded-md bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-bold tracking-wider uppercase">
                Module A: Imaging &amp; Anatomy
              </span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${imagingReady ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                {imagingReady ? '● Service Operational' : '● Degraded'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-heading mb-2">
              CT Imaging &amp; 3D Digital Twin Workstation
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Provides multi-planar reformatted (MPR) axial, coronal, and sagittal CT slice inspection with dynamic window/level controls and semi-transparent segmentation overlays. Renders real-time Three.js 3D GLB surface reconstructions of liver parenchyme, metastatic nodules, hepatic venous drainage, and portal inflow veins with quantitative volume analysis.
            </p>
            <ul className="text-xs text-slate-600 space-y-2 mb-6">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>Multi-planar 2D slice viewer with organ &amp; vessel masks</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>Real 3D GLB surface meshes with opacity &amp; visibility toggles</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>Automated parenchyme, tumor burden %, and resection margins</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>Side-by-side anatomical case comparison</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => onNavigate('imaging')}
            className="w-full btn-secondary flex items-center justify-center gap-2"
          >
            <span>Open Imaging Workstation</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-600" />
          </button>
        </div>

        {/* Workflow B: Clinical ML */}
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-1 rounded-md bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold tracking-wider uppercase">
                Module B: Clinical AI
              </span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${clinicalReady ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {clinicalReady ? '● Pipeline Ready' : '● Unavailable'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-heading mb-2">
              Clinical HCC Survival Machine Learning
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Executes the verified Random Forest classification pipeline trained strictly on development data from the UCI HCC Survival repository (Santos et al., 2015). Validates 49 structured clinical, biochemical, and demographic inputs with automated missing-data imputation and input bounds verification.
            </p>
            <ul className="text-xs text-slate-600 space-y-2 mb-6">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>49-feature schema organized into 8 clinical physiological groups</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>Pre-fitted median/mode imputer + robust scaling pipeline</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>One-year survival classification score with strict research disclaimer</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>Benchmarked against 8 candidate algorithms with Wilson 95% CIs</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => onNavigate('clinical')}
            className="w-full btn-secondary flex items-center justify-center gap-2"
          >
            <span>Launch Clinical Inference</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-600" />
          </button>
        </div>
      </div>

      {/* Navigation Footnotes & Secondary Options */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-xs text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>System Status: FastAPI v2.0.0 | scikit-learn v1.4.2 | Three.js WebGL</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onNavigate('evaluation')}
            className="text-slate-600 hover:text-teal-700 font-semibold transition-colors underline-offset-4 hover:underline"
          >
            View Evaluation Metrics
          </button>
          <span>•</span>
          <button 
            onClick={() => onNavigate('methods')}
            className="text-slate-600 hover:text-teal-700 font-semibold transition-colors underline-offset-4 hover:underline"
          >
            Research Data &amp; Methods
          </button>
        </div>
      </div>
    </div>
  );
}
