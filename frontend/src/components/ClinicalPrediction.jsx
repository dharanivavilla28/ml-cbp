import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  UserCheck, 
  RotateCcw, 
  Send, 
  AlertCircle, 
  CheckCircle2, 
  Info, 
  ShieldAlert, 
  ChevronDown, 
  ChevronUp, 
  FileCheck,
  TrendingUp,
  Activity,
  Layers,
  Heart,
  HeartPulse,
  Zap
} from 'lucide-react';
import { 
  fetchClinicalSchema, 
  fetchClinicalExamplePatient, 
  predictClinicalSurvival,
  fetchClinicalModelInfo 
} from '../services/api';

const CLINICAL_GROUPS = [
  {
    id: 'demographics',
    title: '1. Demographics',
    description: 'Patient biological sex and chronological age.',
    fields: [
      { name: 'gender', label: 'Gender / Biological Sex', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — Female' }, { value: 1, label: '1 — Male' }] },
      { name: 'age', label: 'Age', type: 'number', unit: 'years', placeholder: 'e.g. 65', min: 0, max: 120, step: 1 }
    ]
  },
  {
    id: 'symptoms_habits',
    title: '2. Symptoms & Substance History',
    description: 'Symptom presentation and documented smoking/alcohol exposure.',
    fields: [
      { name: 'symptoms', label: 'Overt Symptoms Present', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'smoking', label: 'Smoking History', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'smoking_packs_year', label: 'Smoking Exposure', type: 'number', unit: 'packs/year', placeholder: 'e.g. 20', min: 0, step: 0.1 },
      { name: 'alcohol', label: 'Alcohol Consumption History', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'alcohol_grams_day', label: 'Daily Alcohol Intake', type: 'number', unit: 'g/day', placeholder: 'e.g. 50', min: 0, step: 1 }
    ]
  },
  {
    id: 'liver_disease',
    title: '3. Liver Pathology & Comorbidities',
    description: 'Pre-existing liver conditions, vascular involvement, and comorbidities.',
    fields: [
      { name: 'cirrhosis', label: 'Cirrhosis', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'endemic', label: 'Endemic Region Resident', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'diabetes', label: 'Diabetes Mellitus', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'obesity', label: 'Obesity', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'hemochromatosis', label: 'Hemochromatosis', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'hypertension', label: 'Arterial Hypertension', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'renal_insufficiency', label: 'Renal Insufficiency', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'hiv', label: 'HIV Infection', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'nash', label: 'NASH / NAFLD', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'varices', label: 'Esophageal Varices', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'splenomegaly', label: 'Splenomegaly', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'portal_hypertension', label: 'Portal Hypertension', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'portal_vein_thrombosis', label: 'Portal Vein Thrombosis', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] }
    ]
  },
  {
    id: 'hepatitis_serology',
    title: '4. Viral Hepatitis Serology',
    description: 'Hepatitis B (HBsAg, HBeAg, HBcAb) and Hepatitis C (HCVAb) status.',
    fields: [
      { name: 'hbsag', label: 'HBsAg (Hepatitis B Surface Ag)', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — Negative' }, { value: 1, label: '1 — Positive' }] },
      { name: 'hbeag', label: 'HBeAg (Hepatitis B Envelope Ag)', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — Negative' }, { value: 1, label: '1 — Positive' }] },
      { name: 'hbcab', label: 'HBcAb (Hepatitis B Core Ab)', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — Negative' }, { value: 1, label: '1 — Positive' }] },
      { name: 'hcvab', label: 'HCVAb (Hepatitis C Antibody)', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — Negative' }, { value: 1, label: '1 — Positive' }] }
    ]
  },
  {
    id: 'tumor_characteristics',
    title: '5. Tumor Burden & Metastasis',
    description: 'Tumor lesion counts, maximum dimension, radiological hallmarks, and metastases.',
    fields: [
      { name: 'nodules', label: 'Number of Nodules', type: 'number', placeholder: 'e.g. 1', min: 0, step: 1 },
      { name: 'major_dimension', label: 'Major Nodule Dimension', type: 'number', unit: 'cm', placeholder: 'e.g. 3.5', min: 0, step: 0.1 },
      { name: 'metastasis', label: 'Distant Metastases Present', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] },
      { name: 'hallmark', label: 'Radiological Hallmark Present', type: 'select', options: [{ value: '', label: 'Select...' }, { value: 0, label: '0 — No' }, { value: 1, label: '1 — Yes' }] }
    ]
  },
  {
    id: 'clinical_status',
    title: '6. Clinical Performance & Hepatic Decompensation',
    description: 'ECOG performance status, hepatic encephalopathy, and ascites grades.',
    fields: [
      { 
        name: 'performance_status', 
        label: 'ECOG Performance Status', 
        type: 'select', 
        options: [
          { value: '', label: 'Select...' }, 
          { value: 0, label: '0 — Active, fully functional' }, 
          { value: 1, label: '1 — Restricted strenuous activity' }, 
          { value: 2, label: '2 — Ambulatory, capable of self-care' },
          { value: 3, label: '3 — Limited self-care, >50% bedbound' },
          { value: 4, label: '4 — Completely disabled, bedbound' }
        ] 
      },
      { 
        name: 'encephalopathy', 
        label: 'Hepatic Encephalopathy Grade', 
        type: 'select', 
        options: [
          { value: '', label: 'Select...' }, 
          { value: 1, label: '1 — None' }, 
          { value: 2, label: '2 — Grade I/II' }, 
          { value: 3, label: '3 — Grade III/IV' }
        ] 
      },
      { 
        name: 'ascites', 
        label: 'Ascites Severity Grade', 
        type: 'select', 
        options: [
          { value: '', label: 'Select...' }, 
          { value: 1, label: '1 — None' }, 
          { value: 2, label: '2 — Slight / Mild' }, 
          { value: 3, label: '3 — Moderate to Severe' }
        ] 
      }
    ]
  },
  {
    id: 'coagulation_hematology',
    title: '7. Coagulation & Hematology Lab Panel',
    description: 'Prothrombin time (INR), haemoglobin, leukocyte count, and platelets.',
    fields: [
      { name: 'inr', label: 'INR (Prothrombin Time)', type: 'number', placeholder: 'e.g. 1.2', min: 0.5, max: 10, step: 0.01 },
      { name: 'hemoglobin', label: 'Haemoglobin', type: 'number', unit: 'g/dL', placeholder: 'e.g. 13.5', min: 0, step: 0.1 },
      { name: 'mcv', label: 'Mean Corpuscular Volume (MCV)', type: 'number', unit: 'fL', placeholder: 'e.g. 90', min: 0, step: 0.1 },
      { name: 'leukocytes', label: 'Leukocytes (WBC)', type: 'number', unit: 'cells/mm³', placeholder: 'e.g. 2600', min: 0, step: 1 },
      { name: 'platelets', label: 'Platelet Count', type: 'number', unit: '×10³/mm³', placeholder: 'e.g. 109000', min: 0, step: 1 }
    ]
  },
  {
    id: 'biochemistry_serum',
    title: '8. Liver Biochemistry & Biomarkers',
    description: 'Alpha-fetoprotein (AFP), bilirubin, transaminases, alkaline phosphatase, and ferritin.',
    fields: [
      { name: 'afp', label: 'Alpha-Fetoprotein (AFP)', type: 'number', unit: 'ng/mL', placeholder: 'e.g. 25', min: 0, step: 0.1 },
      { name: 'albumin', label: 'Serum Albumin', type: 'number', unit: 'g/dL', placeholder: 'e.g. 3.8', min: 0, step: 0.1 },
      { name: 'total_proteins', label: 'Total Serum Proteins', type: 'number', unit: 'g/dL', placeholder: 'e.g. 7.0', min: 0, step: 0.1 },
      { name: 'total_bilirubin', label: 'Total Bilirubin', type: 'number', unit: 'mg/dL', placeholder: 'e.g. 1.1', min: 0, step: 0.1 },
      { name: 'direct_bilirubin', label: 'Direct Bilirubin', type: 'number', unit: 'mg/dL', placeholder: 'e.g. 0.4', min: 0, step: 0.1 },
      { name: 'alt', label: 'ALT (Alanine Aminotransferase)', type: 'number', unit: 'U/L', placeholder: 'e.g. 45', min: 0, step: 1 },
      { name: 'ast', label: 'AST (Aspartate Aminotransferase)', type: 'number', unit: 'U/L', placeholder: 'e.g. 40', min: 0, step: 1 },
      { name: 'alp', label: 'Alkaline Phosphatase (ALP)', type: 'number', unit: 'U/L', placeholder: 'e.g. 110', min: 0, step: 1 },
      { name: 'ggt', label: 'GGT (Gamma-Glutamyl Transferase)', type: 'number', unit: 'U/L', placeholder: 'e.g. 60', min: 0, step: 1 },
      { name: 'creatinine', label: 'Serum Creatinine', type: 'number', unit: 'mg/dL', placeholder: 'e.g. 0.9', min: 0, step: 0.01 },
      { name: 'ferritin', label: 'Ferritin', type: 'number', unit: 'ng/mL', placeholder: 'e.g. 350', min: 0, step: 0.1 },
      { name: 'iron', label: 'Serum Iron', type: 'number', unit: 'µg/dL', placeholder: 'e.g. 95', min: 0, step: 0.1 },
      { name: 'oxygen_saturation', label: 'Transferrin Saturation', type: 'number', unit: '%', placeholder: 'e.g. 30', min: 0, max: 100, step: 0.1 }
    ]
  }
];

// ─── Demo Preset Profiles ────────────────────────────────────────────
// Two contrasting patients for quick faculty demo: one expected-survivor, one expected-deceased.
// Values are realistic and drawn from plausible UCI HCC Survival feature ranges.
const DEMO_PRESETS = [
  {
    id: 'low_risk',
    title: 'Patient A — Low Risk',
    subtitle: 'Early-stage, compensated, favorable labs',
    description: '52 y/o female, no cirrhosis, single small nodule, normal synthetic function, ECOG 0.',
    expectedOutcome: 'Survived',
    accentColor: 'emerald',
    icon: 'heart',
    data: {
      gender: 0, age: 52, symptoms: 0, alcohol: 0, hbsag: 0, hbeag: 0, hbcab: 0, hcvab: 1,
      cirrhosis: 0, endemic: 0, smoking: 0, diabetes: 0, obesity: 0, hemochromatosis: 0,
      hypertension: 0, renal_insufficiency: 0, hiv: 0, nash: 0, varices: 0, splenomegaly: 0,
      portal_hypertension: 0, portal_vein_thrombosis: 0, metastasis: 0, hallmark: 1,
      alcohol_grams_day: 0, smoking_packs_year: 0, performance_status: 0, encephalopathy: 1,
      ascites: 1, inr: 1.05, afp: 8.2, hemoglobin: 14.1, mcv: 88, leukocytes: 5800,
      platelets: 220000, albumin: 4.2, total_bilirubin: 0.7, alt: 28, ast: 25,
      ggt: 35, alp: 78, total_proteins: 7.5, creatinine: 0.75, nodules: 1,
      major_dimension: 1.8, direct_bilirubin: 0.2, iron: 95, oxygen_saturation: 32, ferritin: 120
    }
  },
  {
    id: 'high_risk',
    title: 'Patient B — High Risk',
    subtitle: 'Advanced, decompensated, poor prognosis',
    description: '74 y/o male, cirrhotic, multifocal disease, portal hypertension, ECOG 3.',
    expectedOutcome: 'Died',
    accentColor: 'rose',
    icon: 'heartPulse',
    data: {
      gender: 1, age: 74, symptoms: 1, alcohol: 1, hbsag: 1, hbeag: 0, hbcab: 1, hcvab: 0,
      cirrhosis: 1, endemic: 1, smoking: 1, diabetes: 1, obesity: 0, hemochromatosis: 0,
      hypertension: 1, renal_insufficiency: 1, hiv: 0, nash: 1, varices: 1, splenomegaly: 1,
      portal_hypertension: 1, portal_vein_thrombosis: 1, metastasis: 1, hallmark: 1,
      alcohol_grams_day: 120, smoking_packs_year: 45, performance_status: 3, encephalopathy: 2,
      ascites: 3, inr: 2.1, afp: 850, hemoglobin: 9.2, mcv: 105, leukocytes: 11200,
      platelets: 62000, albumin: 2.4, total_bilirubin: 4.8, alt: 95, ast: 120,
      ggt: 280, alp: 310, total_proteins: 5.8, creatinine: 1.9, nodules: 4,
      major_dimension: 8.5, direct_bilirubin: 3.1, iron: 210, oxygen_saturation: 58, ferritin: 890
    }
  }
];

export default function ClinicalPrediction({ onNavigateToEvaluation }) {
  const [formData, setFormData] = useState({});
  const [modelInfo, setModelInfo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  useEffect(() => {
    fetchClinicalModelInfo()
      .then(info => setModelInfo(info))
      .catch(err => console.warn('Could not fetch model info:', err));
  }, []);

  // All field names across the 49-feature form
  const allFieldNames = CLINICAL_GROUPS.flatMap(g => g.fields.map(f => f.name));

  // Build a lookup of which fields are selects (for normalization)
  const selectFieldNames = new Set(
    CLINICAL_GROUPS.flatMap(g => g.fields.filter(f => f.type === 'select').map(f => f.name))
  );

  const enteredCount = allFieldNames.filter(k => 
    formData[k] !== '' && formData[k] !== null && formData[k] !== undefined
  ).length;
  const missingCount = 49 - enteredCount;

  const handleInputChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value === '' ? null : (isNaN(value) ? value : Number(value))
    }));
  };

  // Normalize example patient data: float booleans (0.0, 1.0) → integers for select fields
  const normalizeExampleData = (raw) => {
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v === null || v === undefined) {
        out[k] = null;
      } else if (selectFieldNames.has(k)) {
        // Select values must be integers to match option value attributes
        out[k] = Number(Math.round(Number(v)));
      } else {
        out[k] = Number(v);
      }
    }
    return out;
  };

  const handleLoadExample = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const example = await fetchClinicalExamplePatient();
      // Normalize: coerce float selects to integers so React controlled selects render correctly
      setFormData(normalizeExampleData(example));
      setSuccessNotice('Loaded official holdout patient benchmark record (N=49 features). Ready for inference.');
      setPredictionResult(null);
    } catch (err) {
      setErrorMessage(`Failed loading example record: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoadPreset = (preset) => {
    setFormData(normalizeExampleData(preset.data));
    setPredictionResult(null);
    setErrorMessage(null);
    setSuccessNotice(`Loaded demo profile: ${preset.title}. ${preset.description} Click "Run Research Inference" to execute.`);
  };

  const handleReset = () => {
    setFormData({});
    setPredictionResult(null);
    setErrorMessage(null);
    setSuccessNotice(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessNotice(null);

    if (enteredCount < 5) {
      setErrorMessage('Please provide at least 5 observed clinical features. The model pipeline requires minimum observations before applying imputation.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Build clean payload with null for missing fields
      const payload = {};
      allFieldNames.forEach(fieldName => {
        if (formData[fieldName] !== undefined && formData[fieldName] !== '' && formData[fieldName] !== null) {
          payload[fieldName] = formData[fieldName];
        } else {
          payload[fieldName] = null;
        }
      });

      const response = await predictClinicalSurvival(payload);
      if (response && response.length > 0) {
        setPredictionResult(response[0]);
      } else {
        throw new Error('No prediction output returned from backend.');
      }
    } catch (err) {
      console.error('Prediction request error:', err);
      setErrorMessage(err.message || 'An error occurred while executing clinical model inference.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn max-w-6xl mx-auto">
      {/* Header & Context */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-2">
              <Cpu className="w-3.5 h-3.5 text-teal-600" />
              <span>SUPERVISED CLINICAL HCC MACHINE LEARNING</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 font-heading">
              Clinical HCC Survival Research Prediction
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Executes the selected Random Forest model fitted exclusively on the 132-patient development cohort of the UCI HCC Survival dataset. Preprocesses 49 clinical, serological, and biochemical features using median/mode imputation and robust scaling.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleLoadExample}
              disabled={isSubmitting}
              className="btn-secondary text-teal-700 hover:text-teal-900 border-slate-300"
              title="Loads verified holdout benchmark record from liver-ml-only/examples/patient.json"
            >
              <UserCheck className="w-4 h-4 text-teal-600" />
              <span>Load Holdout Patient Example</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={isSubmitting}
              className="btn-secondary text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Feature Completion Status Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-600 font-medium">Form Completion:</span>
            <div className="flex items-center gap-2">
              <div className="w-36 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${enteredCount >= 5 ? 'bg-teal-600' : 'bg-amber-500'}`}
                  style={{ width: `${(enteredCount / 49) * 100}%` }}
                />
              </div>
              <span className="font-mono text-slate-900 font-bold">{enteredCount} / 49</span>
              <span className="text-slate-500">features observed</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            {missingCount === 0 ? (
              <span className="text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Complete profile (0 missing)
              </span>
            ) : (
              <span>
                {missingCount} missing features will be imputed via training-fitted imputer
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ─── Quick Demo Preset Cards ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DEMO_PRESETS.map((preset) => {
          const isLow = preset.accentColor === 'emerald';
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset)}
              disabled={isSubmitting}
              className={`group relative text-left p-5 rounded-xl border-2 transition-all duration-200 hover:shadow-lg ${
                isLow
                  ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 hover:border-emerald-400'
                  : 'bg-gradient-to-br from-rose-50 to-orange-50 border-rose-200 hover:border-rose-400'
              }`}
            >
              {/* Accent bar top */}
              <div className={`absolute top-0 left-5 right-5 h-0.5 rounded-b ${
                isLow ? 'bg-emerald-400 group-hover:bg-emerald-500' : 'bg-rose-400 group-hover:bg-rose-500'
              } transition-colors`} />

              <div className="flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isLow ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                }`}>
                  {isLow
                    ? <Heart className="w-5 h-5" />
                    : <HeartPulse className="w-5 h-5" />
                  }
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-bold text-slate-900 font-heading">{preset.title}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isLow
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-100 text-rose-700 border border-rose-200'
                    }`}>
                      Expected: {preset.expectedOutcome}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 mb-1">{preset.subtitle}</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{preset.description}</p>
                  <div className={`mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                    isLow ? 'text-emerald-700' : 'text-rose-700'
                  } group-hover:underline underline-offset-2`}>
                    <Zap className="w-3 h-3" />
                    Click to load all 49 features instantly
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Success Notification */}
      {successNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-3 shadow-xs">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-bold block text-red-900 mb-0.5">Input Validation / Submission Error</span>
            {errorMessage}
          </div>
        </div>
      )}

      {/* Prediction Output Card (When Available) */}
      {predictionResult && (
        <div className="bg-white border-2 border-teal-600 p-6 rounded-xl shadow-md animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-600" />
              <span className="text-sm font-bold text-slate-900 uppercase tracking-wider font-heading">
                Inference Result — Random Forest Survival Classifier
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-amber-50 text-amber-800 border border-amber-200 uppercase">
              Research Use Only
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6 items-center">
            {/* Predicted Class */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">
                Model Classification (1-Year)
              </div>
              <div className={`text-xl font-extrabold ${predictionResult.predicted_class === 1 ? 'text-emerald-700' : 'text-amber-700'}`}>
                {predictionResult.predicted_class === 1 ? 'Survived at 1 Year' : 'Died Within 1 Year'}
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-mono">
                Class {predictionResult.predicted_class} (Decision threshold: {predictionResult.threshold.toFixed(2)})
              </div>
            </div>

            {/* Survival Score Meter */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">
                Model Survival Score
              </div>
              <div className="text-2xl font-black text-teal-700 font-mono">
                {(predictionResult.survival_score * 100).toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Raw score: <span className="font-mono text-slate-800 font-semibold">{predictionResult.survival_score.toFixed(4)}</span>
              </div>
            </div>

            {/* Death Score Meter */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">
                Model Death Score
              </div>
              <div className="text-2xl font-black text-slate-700 font-mono">
                {(predictionResult.death_score * 100).toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Raw score: <span className="font-mono text-slate-800 font-semibold">{predictionResult.death_score.toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Pipeline Note */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2.5 mb-4">
            <Info className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900">Pipeline Execution Note: </span>
              {predictionResult.note}
            </div>
          </div>

          {/* Scientific Disclaimer */}
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
            <strong className="text-amber-800 uppercase tracking-wider block mb-0.5">
              Scientific Interpretation &amp; Limitation Guardrail:
            </strong>
            {predictionResult.scientific_interpretation}
          </div>

          {onNavigateToEvaluation && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={onNavigateToEvaluation}
                className="text-xs text-teal-700 hover:text-teal-900 underline-offset-4 hover:underline font-semibold"
              >
                Inspect Official Holdout &amp; Cross-Validation Evaluation Artifacts &rarr;
              </button>
            </div>
          )}
        </div>
      )}

      {/* The 49-Feature Clinical Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {CLINICAL_GROUPS.map((group) => (
            <div key={group.id} className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2.5 mb-4">
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    {group.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {group.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {group.fields.map((field) => (
                    <div 
                      key={field.name}
                      className={`flex flex-col gap-1 ${field.name === 'performance_status' ? 'sm:col-span-2' : ''}`}
                    >
                      <label 
                        htmlFor={`field-${field.name}`}
                        className="text-[11px] font-semibold text-slate-700 flex items-center justify-between"
                      >
                        <span className="truncate" title={field.label}>{field.label}</span>
                        {field.unit && (
                          <span className="text-[9px] text-slate-500 font-mono font-medium">{field.unit}</span>
                        )}
                      </label>

                      {field.type === 'select' ? (
                        <select
                          id={`field-${field.name}`}
                          value={formData[field.name] !== undefined ? formData[field.name] : ''}
                          onChange={(e) => handleInputChange(field.name, e.target.value)}
                        >
                          {field.options.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`field-${field.name}`}
                          type="number"
                          value={formData[field.name] !== undefined ? formData[field.name] : ''}
                          onChange={(e) => handleInputChange(field.name, e.target.value)}
                          placeholder={field.placeholder || ''}
                          min={field.min}
                          max={field.max}
                          step={field.step || 'any'}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Form Submission Footer Bar */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-20">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Active Pipeline: </span>
            <span>Random Forest (49 inputs &bull; 0.50 threshold &bull; pre-fitted imputer)</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSubmitting}
              className="btn-secondary w-1/3 sm:w-auto"
            >
              Reset All
            </button>
            <button
              type="submit"
              disabled={isSubmitting || enteredCount < 5}
              className="btn-primary flex-1 sm:flex-initial"
            >
              <Send className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-pulse' : ''}`} />
              <span>{isSubmitting ? 'Executing Inference...' : 'Run Research Inference'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
