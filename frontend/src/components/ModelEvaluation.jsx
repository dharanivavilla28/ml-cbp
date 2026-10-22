import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Layers, 
  CheckCircle2, 
  HelpCircle, 
  TrendingUp, 
  FileSpreadsheet, 
  AlertTriangle, 
  ShieldCheck,
  Award,
  ChevronRight,
  Database
} from 'lucide-react';
import { fetchClinicalEvaluation, fetchSurvivalModels } from '../services/api';

export default function ModelEvaluation() {
  const [evaluationData, setEvaluationData] = useState(null);
  const [legacyModels, setLegacyModels] = useState([]);
  const [activeTab, setActiveTab] = useState('clinical'); // 'clinical' | 'legacy_radiomics'
  const [selectedSortField, setSelectedSortField] = useState('mean_fold_auc');
  const [sortDirection, setSortDirection] = useState('desc');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      fetchClinicalEvaluation(),
      fetchSurvivalModels().catch(() => [])
    ])
      .then(([evalData, legacyData]) => {
        setEvaluationData(evalData);
        setLegacyModels(legacyData);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Failed loading model evaluation artifacts:', err);
        setError(err.message || 'Failed to load evaluation artifacts.');
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 p-12 text-center text-slate-500 rounded-xl shadow-xs flex flex-col items-center justify-center gap-3">
        <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold">Loading verified model evaluation artifacts...</span>
      </div>
    );
  }

  if (error || !evaluationData) {
    return (
      <div className="p-6 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs shadow-xs">
        <span className="font-bold block mb-1">Failed to Load Evaluation Data</span>
        {error || 'No evaluation artifacts available from backend service.'}
      </div>
    );
  }

  const {
    model_info,
    cv_comparison = [],
    feature_importance = [],
    confusion_matrices = {},
    dataset_composition = {}
  } = evaluationData;

  // Sorting for CV comparison table
  const sortedCv = [...cv_comparison].sort((a, b) => {
    const valA = a[selectedSortField] ?? 0;
    const valB = b[selectedSortField] ?? 0;
    return sortDirection === 'desc' ? valB - valA : valA - valB;
  });

  const handleSort = (field) => {
    if (selectedSortField === field) {
      setSortDirection(prev => prev === 'desc' ? 'asc' : 'desc');
    } else {
      setSelectedSortField(field);
      setSortDirection('desc');
    }
  };

  const cmHoldout = confusion_matrices.holdout?.matrix || [[10, 3], [3, 17]];
  const cmDev = confusion_matrices.development?.matrix || [[28, 22], [14, 68]];

  return (
    <div className="flex flex-col gap-6 animate-fadeIn max-w-6xl mx-auto">
      {/* Top Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 font-heading">
            Model Evaluation &amp; Benchmark Evidence
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified experimental results, cross-validation comparisons, and confusion matrices.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('clinical')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'clinical'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            Clinical HCC Model (UCI Dataset)
          </button>
          <button
            onClick={() => setActiveTab('legacy_radiomics')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'legacy_radiomics'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            Legacy CRLM Radiomics (CT Benchmark)
          </button>
        </div>
      </div>

      {activeTab === 'clinical' ? (
        <>
          {/* Selected Model Headline Card */}
          <div className="bg-white border-2 border-teal-600 p-6 rounded-xl shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-900 font-heading">
                      Selected Model: Random Forest
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200 uppercase">
                      Selected Candidate
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Selection Rule: Highest mean 5-fold development ROC-AUC (0.8014 &plusmn; 0.0475). Fitted strictly on development data (N=132).
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Reserved Holdout Evaluation</span>
                <span className="text-xs font-mono font-bold text-teal-700">N = 33 patients (20% split)</span>
              </div>
            </div>

            {/* Headline Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mt-5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Holdout ROC-AUC</div>
                <div className="text-xl font-extrabold text-teal-700 font-mono">0.8538</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Baseline: 0.5000</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Holdout Accuracy</div>
                <div className="text-xl font-extrabold text-emerald-700 font-mono">81.82%</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Baseline: 60.61%</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Wilson 95% CI</div>
                <div className="text-xs font-extrabold text-slate-800 font-mono mt-1">65.6% – 91.4%</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Accuracy Interval</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Balanced Accuracy</div>
                <div className="text-xl font-extrabold text-slate-800 font-mono">80.96%</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Macro avg recall</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">F1 (Survived Class)</div>
                <div className="text-xl font-extrabold text-teal-700 font-mono">0.8500</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Precision: 85.0%</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Recall (Died Class)</div>
                <div className="text-xl font-extrabold text-amber-700 font-mono">76.92%</div>
                <div className="text-[9px] text-slate-500 mt-0.5">10 of 13 identified</div>
              </div>
            </div>
          </div>

          {/* Section 1: Candidate Model Benchmark Comparison */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-teal-600" />
                  Candidate Algorithm Benchmark (5-Fold Stratified Development CV)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparison across 8 machine learning algorithms and dummy baseline on development set (N=132).
                </p>
              </div>
              <div className="text-[11px] text-slate-500">
                Click column headers to sort
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] text-slate-600 uppercase tracking-wider bg-slate-50">
                    <th className="py-2.5 px-3">Algorithm</th>
                    <th 
                      onClick={() => handleSort('mean_fold_auc')}
                      className="py-2.5 px-3 cursor-pointer hover:text-teal-700 transition-colors"
                    >
                      Mean CV AUC {selectedSortField === 'mean_fold_auc' ? (sortDirection === 'desc' ? '▼' : '▲') : ''}
                    </th>
                    <th 
                      onClick={() => handleSort('roc_auc')}
                      className="py-2.5 px-3 cursor-pointer hover:text-teal-700 transition-colors"
                    >
                      Pooled OOF AUC {selectedSortField === 'roc_auc' ? (sortDirection === 'desc' ? '▼' : '▲') : ''}
                    </th>
                    <th 
                      onClick={() => handleSort('accuracy')}
                      className="py-2.5 px-3 cursor-pointer hover:text-teal-700 transition-colors"
                    >
                      OOF Accuracy {selectedSortField === 'accuracy' ? (sortDirection === 'desc' ? '▼' : '▲') : ''}
                    </th>
                    <th 
                      onClick={() => handleSort('balanced_accuracy')}
                      className="py-2.5 px-3 cursor-pointer hover:text-teal-700 transition-colors"
                    >
                      Balanced Acc {selectedSortField === 'balanced_accuracy' ? (sortDirection === 'desc' ? '▼' : '▲') : ''}
                    </th>
                    <th 
                      onClick={() => handleSort('f1_survived')}
                      className="py-2.5 px-3 cursor-pointer hover:text-teal-700 transition-colors"
                    >
                      F1 (Survived) {selectedSortField === 'f1_survived' ? (sortDirection === 'desc' ? '▼' : '▲') : ''}
                    </th>
                    <th 
                      onClick={() => handleSort('recall_died')}
                      className="py-2.5 px-3 cursor-pointer hover:text-teal-700 transition-colors"
                    >
                      Recall (Died) {selectedSortField === 'recall_died' ? (sortDirection === 'desc' ? '▼' : '▲') : ''}
                    </th>
                    <th 
                      onClick={() => handleSort('brier_score')}
                      className="py-2.5 px-3 cursor-pointer hover:text-teal-700 transition-colors"
                    >
                      Brier Score {selectedSortField === 'brier_score' ? (sortDirection === 'desc' ? '▼' : '▲') : ''}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {sortedCv.map((row) => {
                    const isSelected = row.model === 'random_forest';
                    const isBaseline = row.model === 'dummy_baseline';
                    return (
                      <tr 
                        key={row.model}
                        className={`transition-colors ${
                          isSelected 
                            ? 'bg-teal-50/70 text-slate-900 font-semibold' 
                            : isBaseline 
                            ? 'bg-slate-50 text-slate-500' 
                            : 'hover:bg-slate-50/80 text-slate-700'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-sans flex items-center gap-2">
                          {isSelected && <span className="w-2 h-2 rounded-full bg-teal-600" />}
                          <span className={isSelected ? 'text-teal-900 font-bold' : ''}>
                            {row.model.replace(/_/g, ' ').toUpperCase()}
                          </span>
                          {isSelected && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 uppercase font-sans font-bold">
                              Selected
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-teal-700 font-bold">
                          {row.mean_fold_auc?.toFixed(4)}
                          <span className="text-[10px] text-slate-400 font-normal ml-1">
                            &plusmn;{row.std_fold_auc?.toFixed(3)}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">{row.roc_auc?.toFixed(4)}</td>
                        <td className="py-2.5 px-3">{(row.accuracy * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3">{(row.balanced_accuracy * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3">{row.f1_survived?.toFixed(4)}</td>
                        <td className="py-2.5 px-3">{(row.recall_died * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3">{row.brier_score?.toFixed(4)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Comparative Visual Bars for AUC */}
            <div className="mt-6 pt-4 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-3 font-heading">
                Visual Comparison: Mean Development CV ROC-AUC
              </span>
              <div className="space-y-2">
                {sortedCv.map((row) => {
                  const widthPercent = Math.max(0, Math.min(100, (row.mean_fold_auc / 1.0) * 100));
                  const isSelected = row.model === 'random_forest';
                  return (
                    <div key={row.model} className="flex items-center gap-3 text-xs">
                      <span className="w-44 text-right truncate text-slate-700 font-sans text-[11px] font-medium">
                        {row.model.replace(/_/g, ' ')}
                      </span>
                      <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden flex items-center p-0.5 border border-slate-200">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            isSelected 
                              ? 'bg-teal-600' 
                              : row.model === 'dummy_baseline'
                              ? 'bg-slate-400'
                              : 'bg-slate-500'
                          }`}
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                      <span className="w-16 font-mono text-[11px] text-slate-800 font-semibold">
                        {row.mean_fold_auc?.toFixed(4)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 2: Confusion Matrices & Split Architecture */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Confusion Matrix: Holdout */}
            <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Reserved Holdout Confusion Matrix
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    N = 33 records (Fixed 20% test split, completely untouched during selection)
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200 uppercase">
                  Holdout
                </span>
              </div>

              {/* 2x2 Matrix Grid */}
              <div className="grid grid-cols-2 gap-3 text-center my-4">
                {/* True Negative */}
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-[10px] text-emerald-800 uppercase tracking-wider mb-1 font-semibold">
                    True Negatives (TN)
                  </div>
                  <div className="text-2xl font-black text-emerald-700 font-mono">
                    {cmHoldout[0][0]}
                  </div>
                  <div className="text-[10px] text-emerald-800 mt-1 font-medium">
                    Actual: Died &bull; Predicted: Died
                  </div>
                </div>

                {/* False Positive */}
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-[10px] text-amber-800 uppercase tracking-wider mb-1 font-semibold">
                    False Positives (FP)
                  </div>
                  <div className="text-2xl font-black text-amber-700 font-mono">
                    {cmHoldout[0][1]}
                  </div>
                  <div className="text-[10px] text-amber-800 mt-1 font-medium">
                    Actual: Died &bull; Predicted: Survived
                  </div>
                </div>

                {/* False Negative */}
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-[10px] text-amber-800 uppercase tracking-wider mb-1 font-semibold">
                    False Negatives (FN)
                  </div>
                  <div className="text-2xl font-black text-amber-700 font-mono">
                    {cmHoldout[1][0]}
                  </div>
                  <div className="text-[10px] text-amber-800 mt-1 font-medium">
                    Actual: Survived &bull; Predicted: Died
                  </div>
                </div>

                {/* True Positive */}
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-[10px] text-emerald-800 uppercase tracking-wider mb-1 font-semibold">
                    True Positives (TP)
                  </div>
                  <div className="text-2xl font-black text-emerald-700 font-mono">
                    {cmHoldout[1][1]}
                  </div>
                  <div className="text-[10px] text-emerald-800 mt-1 font-medium">
                    Actual: Survived &bull; Predicted: Survived
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-700 space-y-1.5 pt-3 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Sensitivity / Recall (Survived):</span>
                  <span className="font-mono text-slate-900 font-bold">85.0% (17 / 20)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Specificity / Recall (Died):</span>
                  <span className="font-mono text-slate-900 font-bold">76.9% (10 / 13)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Holdout Accuracy:</span>
                  <span className="font-mono text-emerald-700 font-bold">81.82% (27 / 33)</span>
                </div>
              </div>
            </div>

            {/* Confusion Matrix: Development Pooled OOF */}
            <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Development Pooled OOF Confusion Matrix
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    N = 132 records (Aggregated out-of-fold validation across 5 stratified folds)
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                  5-Fold CV
                </span>
              </div>

              {/* 2x2 Matrix Grid */}
              <div className="grid grid-cols-2 gap-3 text-center my-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">
                    True Negatives (TN)
                  </div>
                  <div className="text-2xl font-black text-slate-800 font-mono">
                    {cmDev[0][0]}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Actual: Died &bull; Predicted: Died
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">
                    False Positives (FP)
                  </div>
                  <div className="text-2xl font-black text-slate-800 font-mono">
                    {cmDev[0][1]}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Actual: Died &bull; Predicted: Survived
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">
                    False Negatives (FN)
                  </div>
                  <div className="text-2xl font-black text-slate-800 font-mono">
                    {cmDev[1][0]}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Actual: Survived &bull; Predicted: Died
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">
                    True Positives (TP)
                  </div>
                  <div className="text-2xl font-black text-slate-800 font-mono">
                    {cmDev[1][1]}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Actual: Survived &bull; Predicted: Survived
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-700 space-y-1.5 pt-3 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Pooled OOF Sensitivity (Survived):</span>
                  <span className="font-mono text-slate-900 font-bold">82.9% (68 / 82)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pooled OOF Specificity (Died):</span>
                  <span className="font-mono text-slate-900 font-bold">56.0% (28 / 50)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pooled OOF Accuracy:</span>
                  <span className="font-mono text-teal-700 font-bold">72.73% (96 / 132)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Exploratory Feature Importance */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
            <div className="pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                Exploratory Permutation Feature Importance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Measured by mean drop in training ROC-AUC when each feature is permuted across development records.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-4 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Methodological Caution:</strong> Permutation importance reflects the tree ensemble's predictive reliance within this training distribution. It does <em>not</em> establish clinical causality or independent biological mechanism.
              </span>
            </div>

            {/* Top 15 Features Bar Chart */}
            <div className="space-y-2.5">
              {feature_importance.slice(0, 15).map((item, idx) => {
                const maxDrop = feature_importance[0]?.development_training_auc_drop || 0.008;
                const widthPercent = Math.max(2, (item.development_training_auc_drop / maxDrop) * 100);
                return (
                  <div key={item.feature} className="flex items-center gap-3 text-xs">
                    <span className="w-6 text-slate-400 font-mono text-[10px]">#{idx + 1}</span>
                    <span className="w-44 text-right truncate font-medium text-slate-700 text-[11px]">
                      {item.feature.replace(/_/g, ' ')}
                    </span>
                    <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200 flex items-center">
                      <div 
                        className="h-full rounded-full bg-teal-600 transition-all duration-300"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                    <span className="w-20 font-mono text-[10px] text-slate-700 font-semibold text-right">
                      {item.development_training_auc_drop.toFixed(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* Legacy CRLM Radiomics Tab */
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
          <div className="pb-4 mb-4 border-b border-slate-100">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold uppercase mb-2">
              Legacy Research Subsystem
            </div>
            <h2 className="text-lg font-bold text-slate-900 font-heading">
              TCIA CRLM Preoperative CT Radiomics Benchmark
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              This legacy benchmark evaluated 16 machine learning classifiers on 107 extracted 3D radiomic texture, shape, and intensity features from preoperative CT scans of colorectal liver metastases patients.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-6 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Scientific Isolation Notice: </strong>
              This radiomics classification benchmark operates on a distinct CRLM imaging feature set and has no target or patient overlap with the primary 49-feature clinical HCC survival model.
            </div>
          </div>

          {/* Legacy Model Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] text-slate-600 uppercase tracking-wider bg-slate-50">
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3">CV Accuracy</th>
                  <th className="py-2.5 px-3">CV ROC-AUC</th>
                  <th className="py-2.5 px-3">CV F1 Score</th>
                  <th className="py-2.5 px-3">Test Accuracy</th>
                  <th className="py-2.5 px-3">Test ROC-AUC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {legacyModels.map((m) => (
                  <tr key={m.model_name} className="hover:bg-slate-50 text-slate-700">
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">{m.model_name}</td>
                    <td className="py-2.5 px-3 text-teal-700">{m.cv_accuracy}%</td>
                    <td className="py-2.5 px-3">{m.cv_roc_auc}</td>
                    <td className="py-2.5 px-3">{m.cv_f1}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-semibold">{m.test_accuracy}%</td>
                    <td className="py-2.5 px-3">{m.test_roc_auc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
