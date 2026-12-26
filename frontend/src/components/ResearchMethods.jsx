import React from 'react';
import { 
  FileText, 
  Database, 
  Cpu, 
  Layers, 
  AlertTriangle, 
  ShieldCheck, 
  BookOpen, 
  ExternalLink,
  GitBranch,
  Split
} from 'lucide-react';

export default function ResearchMethods() {
  return (
    <div className="flex flex-col gap-6 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-3">
          <BookOpen className="w-3.5 h-3.5 text-teal-600" />
          <span>METHODOLOGY &amp; SCIENTIFIC PROVENANCE</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 font-heading">
          Research Data, Algorithms &amp; Validation Protocol
        </h1>
        <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
          Comprehensive documentation of dataset provenance, target definitions, machine learning pipeline architecture, cross-validation protocols, and clinical limitation guardrails.
        </p>
      </div>

      {/* Critical Scientific Architecture Notice */}
      <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 flex items-start gap-3.5 shadow-xs">
        <ShieldCheck className="w-5 h-5 text-teal-700 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-teal-950 leading-relaxed">
          <strong className="text-teal-900 uppercase tracking-wider block mb-1">
            System Separation: Imaging vs. Clinical Survival Intelligence
          </strong>
          LIVERINTEL strictly maintains two independent scientific subsystems:
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2.5">
            <div className="p-3 rounded-lg bg-white border border-teal-200 shadow-xs">
              <span className="font-bold text-sky-800 block mb-1">A. Imaging &amp; 3D Anatomical Twin</span>
              Preoperative CT DICOM volumes and ground-truth segmentation masks from the <em>TCIA Colorectal Liver Metastases (CRLM)</em> archive and 3D-IRCADb-01. Used for volumetric parenchyme, lesion, and vascular resection planning.
            </div>
            <div className="p-3 rounded-lg bg-white border border-teal-200 shadow-xs">
              <span className="font-bold text-teal-800 block mb-1">B. Clinical Machine Learning Pipeline</span>
              49 structured clinical, biochemical, and demographic features from the <em>UCI HCC Survival</em> repository (N=165). Used for binary 1-year survival classification research.
            </div>
          </div>
          <span className="text-[11px] text-teal-800 block mt-2 font-medium">
            * These cohorts are non-paired. CT scans are not fed into the clinical Random Forest model, and clinical features are not derived from the 3D meshes.
          </span>
        </div>
      </div>

      {/* Section 1: Clinical Dataset & Preprocessing Pipeline */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
        <h2 className="text-base font-bold text-slate-900 font-heading mb-3 flex items-center gap-2">
          <Database className="w-4 h-4 text-teal-600" />
          1. Clinical HCC Dataset &amp; Target Definition
        </h2>
        <div className="text-xs text-slate-600 space-y-3 leading-relaxed">
          <p>
            The clinical dataset originates from the <strong>UCI Machine Learning Repository: HCC Survival Dataset</strong> (Santos et al., 2015), collected retrospectively at the Coimbra Hospital and University Centre in Portugal.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Records</div>
              <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">165</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">Input Features</div>
              <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">49</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">Survived at 1 Year</div>
              <div className="text-lg font-bold text-emerald-700 font-mono mt-0.5">102 (61.8%)</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">Died within 1 Year</div>
              <div className="text-lg font-bold text-amber-700 font-mono mt-0.5">63 (38.2%)</div>
            </div>
          </div>
          <p>
            <strong>Target Variable:</strong> Binary one-year survival status (<code className="text-teal-700 bg-slate-100 px-1 py-0.5 rounded font-mono">survived_1year</code>). Class 1 indicates survival at one year post-diagnosis/intervention; Class 0 indicates mortality within one year.
          </p>
          <p>
            <strong>Missing Data Handling:</strong> Missing values account for 10.22% of all feature cells (826 cells). The pipeline utilizes a pre-fitted <code className="text-slate-800 bg-slate-100 px-1 py-0.5 rounded font-mono">ColumnTransformer</code> that applies median imputation to continuous variables and most-frequent category imputation to categorical and ordinal variables. A <code className="text-slate-800 bg-slate-100 px-1 py-0.5 rounded font-mono">MissingIndicator</code> sub-transformer preserves the pattern of missingness.
          </p>
        </div>
      </div>

      {/* Section 2: Rigorous Machine Learning Protocol */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
        <h2 className="text-base font-bold text-slate-900 font-heading mb-3 flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-teal-600" />
          2. Model Selection &amp; Cross-Validation Protocol
        </h2>
        <div className="text-xs text-slate-600 space-y-3 leading-relaxed">
          <p>
            To prevent data leakage, an airtight partitioning protocol was enforced:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
            <li>
              <strong>Stratified Partitioning:</strong> The 165 records were partitioned into an 80% development set (N=132) and a 20% reserved holdout test set (N=33). The holdout set was sequestered and never accessed during feature scaling, imputation fitting, or hyperparameter selection.
            </li>
            <li>
              <strong>5-Fold Stratified Development CV:</strong> 8 candidate algorithms (Random Forest, HistGradientBoosting, Logistic Regression, Gradient Boosting, Extra Trees, KNN, Gaussian Naive Bayes, RBF SVM) plus a dummy baseline were evaluated across identical stratified folds.
            </li>
            <li>
              <strong>Model Selection Criterion:</strong> The model selection rule was predetermined as the candidate with the <em>highest mean out-of-fold validation ROC-AUC</em>. Random Forest achieved the highest score (<strong>0.8014 &plusmn; 0.0475</strong>) and was selected.
            </li>
            <li>
              <strong>Final Holdout Evaluation:</strong> The selected Random Forest was fitted on all 132 development records and evaluated once against the 33 reserved holdout records, achieving an ROC-AUC of <strong>0.8538</strong> and an accuracy of <strong>81.82%</strong> (Wilson 95% CI: 65.6%–91.4%).
            </li>
          </ul>
        </div>
      </div>

      {/* Section 3: Limitations & Clinical Guardrails */}
      <div className="bg-amber-50/50 border border-amber-200 p-6 rounded-xl shadow-xs">
        <h2 className="text-base font-bold text-amber-900 font-heading mb-3 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          3. Methodological Limitations &amp; Ethical Guardrails
        </h2>
        <div className="text-xs text-amber-950 space-y-2.5 leading-relaxed">
          <div className="p-3.5 rounded-lg bg-white border border-amber-200 shadow-xs">
            <strong className="text-slate-900 block mb-0.5">Small Sample Size (N=165):</strong>
            The small sample size warrants cautious interpretation. The Wilson 95% confidence interval for holdout accuracy spans 65.6% to 91.4%, reflecting finite test-set statistical uncertainty.
          </div>
          <div className="p-3.5 rounded-lg bg-white border border-amber-200 shadow-xs">
            <strong className="text-slate-900 block mb-0.5">Non-Calibrated Output Scores:</strong>
            The returned survival scores are raw tree-ensemble decision probabilities, not clinically calibrated survival probabilities or actuarial life-expectancy forecasts.
          </div>
          <div className="p-3.5 rounded-lg bg-white border border-amber-200 shadow-xs">
            <strong className="text-slate-900 block mb-0.5">Absence of External Geographic Validation:</strong>
            The clinical dataset originates from a single European medical center. Prospective external validation across diverse demographics is essential prior to translational clinical consideration.
          </div>
        </div>
      </div>

      {/* Section 4: Formal Academic Citations */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
        <h2 className="text-base font-bold text-slate-900 font-heading mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-teal-600" />
          4. Bibliographic References
        </h2>
        <div className="text-xs text-slate-700 space-y-3 font-mono">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-teal-700 uppercase font-sans mb-1 font-bold">Clinical Dataset Citation</div>
            Santos, M. S., Abreu, P. H., Garc&iacute;a-Laencina, P. J., Sim&atilde;o, A., &amp; Carvalho, A. (2015). 
            <em>A new cluster-based oversampling method for improving survival prediction of hepatocellular carcinoma patients</em>. 
            Journal of Biomedical Informatics, 58, 49-59. DOI: 10.1016/j.jbi.2015.09.012. 
            UCI Machine Learning Repository: HCC Survival (DOI: 10.24432/C5TS4S).
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-purple-700 uppercase font-sans mb-1 font-bold">Imaging Dataset Citation</div>
            The Cancer Imaging Archive (TCIA). 
            <em>Colorectal Liver Metastases (CRLM) Collection</em>. 
            Preoperative CT Scans with Segmentations of Liver, Hepatic Vessels, Portal Vessels, and Tumors. 
            Available via TCIA REST NBIA API v1.
          </div>
        </div>
      </div>
    </div>
  );
}
