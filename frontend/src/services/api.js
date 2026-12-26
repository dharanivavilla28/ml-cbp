const API_BASE = '/api';

async function readResponse(res, label) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `${label}: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchSurgeryData(caseId) {
  return readResponse(await fetch(`${API_BASE}/cases/${caseId}/surgery`), 'Failed to load surgical planning data');
}

export async function simulateResection(caseId, tumorIds, marginMm) {
  return readResponse(await fetch(`${API_BASE}/cases/${caseId}/surgery/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tumor_ids: tumorIds, margin_mm: Number(marginMm) })
  }), 'Resection simulation failed');
}

export function getSurgeryMeshUrl(caseId, tumorIds, marginMm, view) {
  const query = new URLSearchParams();
  tumorIds.forEach((id) => query.append('tumor_ids', id));
  query.set('margin_mm', marginMm);
  query.set('view', view);
  return `${API_BASE}/cases/${caseId}/surgery/mesh?${query.toString()}`;
}

export async function fetchCases() {
  const res = await fetch(`${API_BASE}/cases`);
  if (!res.ok) throw new Error(`Failed to fetch cases: ${res.statusText}`);
  return await res.json();
}

export async function fetchCaseDetails(caseId) {
  const res = await fetch(`${API_BASE}/cases/${caseId}`);
  if (!res.ok) throw new Error(`Failed to fetch case ${caseId}: ${res.statusText}`);
  return await res.json();
}

export async function fetchCaseMetrics(caseId) {
  const res = await fetch(`${API_BASE}/cases/${caseId}/metrics`);
  if (!res.ok) throw new Error(`Failed to fetch metrics for ${caseId}: ${res.statusText}`);
  return await res.json();
}

export function getMeshUrl(caseId, structure) {
  return `${API_BASE}/cases/${caseId}/mesh/${structure}`;
}

export async function triggerReconstruction(caseId) {
  const res = await fetch(`${API_BASE}/cases/${caseId}/reconstruct`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error(`Reconstruction failed: ${res.statusText}`);
  return await res.json();
}

export async function fetchVolumeInfo(caseId) {
  const res = await fetch(`${API_BASE}/cases/${caseId}/volume-info`);
  if (!res.ok) throw new Error(`Failed to fetch volume info for ${caseId}: ${res.statusText}`);
  return await res.json();
}

export function getSliceUrl(caseId, plane, sliceIndex, options = {}) {
  const {
    windowCenter = 60.0,
    windowWidth = 150.0,
    showLiver = true,
    showTumor = true,
    showHepatic = true,
    showPortal = true
  } = options;
  return `${API_BASE}/cases/${caseId}/slice/${plane}/${sliceIndex}?window_center=${windowCenter}&window_width=${windowWidth}&show_liver=${showLiver}&show_tumor=${showTumor}&show_hepatic=${showHepatic}&show_portal=${showPortal}`;
}

export function getThumbnailUrl(caseId) {
  return `${API_BASE}/cases/${caseId}/slice/axial/thumbnail`;
}

export async function fetchSurvivalModels() {
  const res = await fetch(`${API_BASE}/survival/models`);
  if (!res.ok) throw new Error(`Failed to fetch survival models: ${res.statusText}`);
  return await res.json();
}

export async function fetchSurvivalBiomarkers() {
  const res = await fetch(`${API_BASE}/survival/biomarkers`);
  if (!res.ok) throw new Error(`Failed to fetch survival biomarkers: ${res.statusText}`);
  return await res.json();
}

export async function fetchRadiomicPatients() {
  const res = await fetch(`${API_BASE}/survival/patients`);
  if (!res.ok) throw new Error(`Failed to fetch radiomic patients: ${res.statusText}`);
  return await res.json();
}

export async function predictSurvival(modelName, patientId = null, customFeatures = null) {
  const res = await fetch(`${API_BASE}/survival/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model_name: modelName,
      patient_id: patientId,
      custom_features: customFeatures
    })
  });
  if (!res.ok) throw new Error(`Prediction failed: ${res.statusText}`);
  return await res.json();
}

// -------------------------------------------------------------
// System Health Check
// -------------------------------------------------------------
export async function fetchSystemHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
  return await res.json();
}

// -------------------------------------------------------------
// Clinical HCC Machine Learning Endpoints
// -------------------------------------------------------------
export async function fetchClinicalHealth() {
  const res = await fetch(`${API_BASE}/clinical/health`);
  if (!res.ok) throw new Error(`Clinical health check failed: ${res.statusText}`);
  return await res.json();
}

export async function fetchClinicalModelInfo() {
  const res = await fetch(`${API_BASE}/clinical/model-info`);
  if (!res.ok) throw new Error(`Failed to fetch clinical model info: ${res.statusText}`);
  return await res.json();
}

export async function fetchClinicalSchema() {
  const res = await fetch(`${API_BASE}/clinical/schema`);
  if (!res.ok) throw new Error(`Failed to fetch feature schema: ${res.statusText}`);
  return await res.json();
}

export async function fetchClinicalEvaluation() {
  const res = await fetch(`${API_BASE}/clinical/evaluation`);
  if (!res.ok) throw new Error(`Failed to fetch evaluation artifacts: ${res.statusText}`);
  return await res.json();
}

export async function fetchClinicalExamplePatient() {
  const res = await fetch(`${API_BASE}/clinical/example-patient`);
  if (!res.ok) throw new Error(`Failed to load example patient: ${res.statusText}`);
  return await res.json();
}

export async function predictClinicalSurvival(payload) {
  const res = await fetch(`${API_BASE}/clinical/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errorData.detail || `Clinical prediction failed with status ${res.status}`);
  }
  return await res.json();
}

