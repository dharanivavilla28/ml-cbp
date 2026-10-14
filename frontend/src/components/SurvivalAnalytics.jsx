import React, { useState, useEffect } from 'react';
import {
  fetchSurvivalModels,
  fetchSurvivalBiomarkers,
  fetchRadiomicPatients,
  predictSurvival
} from '../services/api';

export default function SurvivalAnalytics() {
  const [models, setModels] = useState([]);
  const [biomarkers, setBiomarkers] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedModel, setSelectedModel] = useState('random_forest_classifier');
  const [selectedPatientId, setSelectedPatientId] = useState('R0004');
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPredicting, setIsPredicting] = useState(false);
  const [activeTab, setActiveTab] = useState('prognosis'); // 'prognosis' | 'benchmark' | 'biomarkers'
  const [searchFilter, setSearchFilter] = useState('');

  // Initial load of models, biomarkers, and patient roster
  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      fetchSurvivalModels(),
      fetchSurvivalBiomarkers(),
      fetchRadiomicPatients()
    ])
      .then(([modelsData, biomarkersData, patientsData]) => {
        setModels(modelsData);
        setBiomarkers(biomarkersData);
        setPatients(patientsData);
        if (patientsData.length > 0) {
          setSelectedPatientId(patientsData[0].rid);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed loading survival analytics:", err);
        setIsLoading(false);
      });
  }, []);

  // Run prediction when model or patient changes
  useEffect(() => {
    if (!selectedModel || !selectedPatientId) return;

    setIsPredicting(true);
    predictSurvival(selectedModel, selectedPatientId)
      .then((data) => {
        setPrediction(data);
        setIsPredicting(false);
      })
      .catch((err) => {
        console.error("Prediction failed:", err);
        setIsPredicting(false);
      });
  }, [selectedModel, selectedPatientId]);

  const currentModelMeta = models.find(
    (m) => m.safe_key === selectedModel || m.safe_key.includes(selectedModel)
  ) || models[0];

  const filteredModels = models.filter((m) =>
    m.model_name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="glass-panel p-6 mb-6">
      {/* Header & Sub-navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-6 border-b border-white/10 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <h2 className="text-xl font-bold font-heading text-white tracking-wide">
              AI Radiomics & Survival Prognostics Engine
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-cyan-950 text-cyan-300 border border-cyan-800/60">
              FeaturesWithLabels Trained
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Multivariate survival prognosis & high-dimensional radiomic biomarker profiling across 16 validated machine learning models.
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-white/10 text-xs">
          <button
            onClick={() => setActiveTab('prognosis')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'prognosis'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Patient Prognosis
          </button>
          <button
            onClick={() => setActiveTab('benchmark')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'benchmark'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Model Benchmark ({models.length})
          </button>
          <button
            onClick={() => setActiveTab('biomarkers')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'biomarkers'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Top Biomarkers ({biomarkers.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-slate-400">
          <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm">Loading trained AI models & radiomics database...</p>
        </div>
      ) : activeTab === 'prognosis' ? (
        /* ================= PROGNOSIS DASHBOARD ================= */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls: Patient & Model Selection */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Patient Selector */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                1. Select Patient Cohort Record
              </label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
              >
                {patients.map((p) => (
                  <option key={p.rid} value={p.rid}>
                    {p.rid} — True Status: {p.survival_label} Survival ({p.longest_diameter_mm ? `${p.longest_diameter_mm}mm` : 'N/A'})
                  </option>
                ))}
              </select>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/5">
                <span>Ground Truth Survival:</span>
                <span className={`font-semibold px-2 py-0.5 rounded ${
                  prediction?.actual_ground_truth === 'Long'
                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/50'
                    : 'bg-rose-950/80 text-rose-400 border border-rose-800/50'
                }`}>
                  {prediction?.actual_ground_truth || 'Loading'}
                </span>
              </div>
            </div>

            {/* Model Selector */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                2. Select Trained Inference Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors mb-3"
              >
                <option value="random_forest_classifier">Random Forest (92.5% Train Acc, 0.975 AUC)</option>
                <option value="support_vector_classifier_rbf_kernel_svm">RBF Kernel SVM (77.5% Train Acc, 0.865 AUC)</option>
                <option value="logistic_regression_l1___lasso">Lasso Logistic L1 (77.5% Train Acc, 0.780 AUC)</option>
                <option value="support_vector_classifier_linear_svm">Linear SVM (75.0% Train Acc, 0.789 AUC)</option>
                <option value="ridge_classifier">Ridge Classifier (75.0% Train Acc, 0.750 AUC)</option>
                <option value="pca_15_comp_+_random_forest">PCA (15 Comp) + Random Forest (52.5% CV Acc)</option>
                <option value="voting_ensemble_hard_soft_hybrid">Voting Ensemble Consensus</option>
                <option value="xgboost_classifier">XGBoost Classifier</option>
                <option value="multi_layer_perceptron_neural_network_mlp">Multi-Layer Perceptron (MLP Neural Net)</option>
                <option value="k_nearest_neighbors_knn">K-Nearest Neighbors (KNN)</option>
              </select>

              {/* Active Model Stats Card */}
              {currentModelMeta && (
                <div className="bg-slate-950/80 p-3 rounded-lg border border-white/5 text-xs flex flex-col gap-2">
                  <div className="flex justify-between text-slate-400">
                    <span>5-Fold CV Accuracy:</span>
                    <span className="font-semibold text-cyan-300">{currentModelMeta.cv_accuracy}%</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>CV ROC-AUC:</span>
                    <span className="font-semibold text-cyan-300">{currentModelMeta.cv_roc_auc}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Sensitivity / Specificity:</span>
                    <span className="font-semibold text-slate-200">
                      {currentModelMeta.cv_sensitivity}% / {currentModelMeta.cv_specificity}%
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Scientific Notice */}
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300/90 leading-relaxed">
              <span className="font-bold">Prognostic Decision Support:</span> Models evaluated with stratified cross-validation on 40 patients. Radiomics provide non-invasive tissue phenotype characterization.
            </div>
          </div>

          {/* Prognosis Visual Cards & Probability Dial */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            {/* Main Prognosis Result Card */}
            <div className="bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950 p-6 rounded-2xl border border-white/10 relative overflow-hidden">
              {isPredicting && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-10">
                  <div className="w-6 h-6 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mr-3"></div>
                  <span className="text-sm font-medium text-slate-200">Computing radiomic inference...</span>
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                    Patient {selectedPatientId} AI Prognosis Output
                  </span>
                  <div className="flex items-center gap-3 mt-1">
                    <h3 className={`text-2xl font-black font-heading ${
                      prediction?.prediction_class === 'Long Survival'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}>
                      {prediction?.prediction_class || 'Predicting...'}
                    </h3>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      prediction?.risk_level?.includes('Low')
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : prediction?.risk_level?.includes('Moderate')
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}>
                      {prediction?.risk_level}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Model Confidence</span>
                  <span className="text-2xl font-bold font-mono text-cyan-300">
                    {prediction?.confidence || 0}%
                  </span>
                </div>
              </div>

              {/* Probability Split Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-emerald-400">
                    Long Survival Probability: {prediction?.probability_long_survival || 0}%
                  </span>
                  <span className="text-rose-400">
                    Short Survival Probability: {prediction?.probability_short_survival || 0}%
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden flex border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700"
                    style={{ width: `${prediction?.probability_long_survival || 50}%` }}
                  ></div>
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-rose-700 transition-all duration-700"
                    style={{ width: `${prediction?.probability_short_survival || 50}%` }}
                  ></div>
                </div>
              </div>

              {/* Concordance with Ground Truth */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-white/5 flex items-center justify-between text-xs">
                <span className="text-slate-400">AI vs Ground Truth Concordance:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200">
                    {prediction?.prediction_class?.startsWith(prediction?.actual_ground_truth)
                      ? '✓ Concordant (True Match)'
                      : '⚠ Discordant with historical record'}
                  </span>
                  <span className={`w-2 h-2 rounded-full ${
                    prediction?.prediction_class?.startsWith(prediction?.actual_ground_truth)
                      ? 'bg-emerald-400'
                      : 'bg-rose-400'
                  }`}></span>
                </div>
              </div>
            </div>

            {/* Patient Biomarker Signature Profile */}
            <div className="bg-slate-900/60 p-5 rounded-xl border border-white/5">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">
                Key Biomarker Signature vs Cohort Baseline
              </h4>
              <div className="space-y-3">
                {prediction?.biomarker_profile?.map((b) => {
                  const isPositiveZ = b.z_score >= 0;
                  const barWidth = Math.min(Math.abs(b.z_score) * 25, 100);
                  return (
                    <div key={b.feature} className="text-xs bg-slate-950/60 p-2.5 rounded-lg border border-white/5">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-mono text-slate-300 font-medium truncate max-w-[320px]">
                          {b.feature}
                        </span>
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="text-slate-400">Val: {b.patient_value}</span>
                          <span className="text-slate-500">(Med: {b.cohort_median})</span>
                          <span className={`px-1.5 py-0.2 rounded font-semibold ${
                            isPositiveZ ? 'text-cyan-300 bg-cyan-950' : 'text-amber-300 bg-amber-950'
                          }`}>
                            Z: {b.z_score > 0 ? `+${b.z_score}` : b.z_score}σ
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${isPositiveZ ? 'bg-cyan-400' : 'bg-amber-400'}`}
                          style={{ width: `${barWidth}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'benchmark' ? (
        /* ================= MODEL BENCHMARK TABLE ================= */
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Search model name or family..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 w-full sm:w-64"
            />
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span>Evaluated on 40 patients with 5-Fold Stratified Cross-Validation</span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/90 text-slate-300 uppercase tracking-wider font-semibold border-b border-white/10">
                  <th className="py-3 px-4">Model Architecture</th>
                  <th className="py-3 px-3 text-center">5-Fold CV Acc</th>
                  <th className="py-3 px-3 text-center">ROC-AUC</th>
                  <th className="py-3 px-3 text-center">F1-Score</th>
                  <th className="py-3 px-3 text-center">Sensitivity</th>
                  <th className="py-3 px-3 text-center">Specificity</th>
                  <th className="py-3 px-3 text-center">Holdout Test Acc</th>
                  <th className="py-3 px-3 text-center">Test ROC-AUC</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {filteredModels.map((m) => {
                  const isSelected = selectedModel === m.safe_key || m.safe_key.includes(selectedModel);
                  return (
                    <tr
                      key={m.model_name}
                      className={`hover:bg-cyan-500/5 transition-colors ${
                        isSelected ? 'bg-cyan-500/10 font-bold' : 'bg-slate-950/40'
                      }`}
                    >
                      <td className="py-2.5 px-4 font-sans font-medium text-slate-200 flex items-center gap-2">
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>}
                        {m.model_name}
                      </td>
                      <td className="py-2.5 px-3 text-center text-cyan-300 font-semibold">
                        {m.cv_accuracy}%
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-200">
                        {m.cv_roc_auc}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-300">
                        {m.cv_f1}
                      </td>
                      <td className="py-2.5 px-3 text-center text-emerald-400">
                        {m.cv_sensitivity}%
                      </td>
                      <td className="py-2.5 px-3 text-center text-amber-400">
                        {m.cv_specificity}%
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-300">
                        {m.test_accuracy}%
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-300">
                        {m.test_roc_auc}
                      </td>
                      <td className="py-2.5 px-4 text-center font-sans">
                        <button
                          onClick={() => {
                            setSelectedModel(m.safe_key);
                            setActiveTab('prognosis');
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                            isSelected
                              ? 'bg-cyan-500 text-slate-950 shadow-sm'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {isSelected ? 'Active' : 'Test Model'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ================= BIOMARKERS TABLE ================= */
        <div className="flex flex-col gap-4">
          <p className="text-xs text-slate-400">
            Top 15 most discriminative radiomic features ranked by ANOVA F-statistic and statistical significance p-value.
          </p>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/90 text-slate-300 uppercase tracking-wider font-semibold border-b border-white/10">
                  <th className="py-3 px-4 text-center w-16">Rank</th>
                  <th className="py-3 px-4">Radiomic Biomarker Feature Name</th>
                  <th className="py-3 px-4 text-center">ANOVA F-Score</th>
                  <th className="py-3 px-4 text-center">p-value</th>
                  <th className="py-3 px-4 text-center">Statistical Significance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {biomarkers.map((b) => (
                  <tr key={b.Feature} className="hover:bg-slate-900/50 transition-colors bg-slate-950/40">
                    <td className="py-2.5 px-4 text-center text-cyan-300 font-bold">
                      #{b.Rank}
                    </td>
                    <td className="py-2.5 px-4 font-sans font-medium text-slate-200">
                      {b.Feature}
                    </td>
                    <td className="py-2.5 px-4 text-center text-slate-200 font-semibold">
                      {b.F_Score.toFixed(3)}
                    </td>
                    <td className="py-2.5 px-4 text-center text-slate-300">
                      {b.p_value.toExponential(3)}
                    </td>
                    <td className="py-2.5 px-4 text-center font-sans">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        b.p_value < 0.05
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : b.p_value < 0.1
                          ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                          : 'bg-slate-900 text-slate-400 border border-white/5'
                      }`}>
                        {b.p_value < 0.05 ? 'p < 0.05 (Sig)' : b.p_value < 0.1 ? 'p < 0.10 (Trend)' : 'Baseline'}
                      </span>
                    </td>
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
