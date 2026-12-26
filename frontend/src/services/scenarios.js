const storageKey = (caseId) => `liverintel-surgery-plans:${encodeURIComponent(caseId)}`;

export function readPlans(caseId, storage = globalThis.sessionStorage) {
  try {
    const parsed = JSON.parse(storage.getItem(storageKey(caseId)) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(caseId, plans, storage) {
  storage.setItem(storageKey(caseId), JSON.stringify(plans));
  return plans;
}

export function savePlan(caseId, plan, plans = readPlans(caseId), storage = globalThis.sessionStorage) {
  const item = { ...plan, id: plan.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
  return persist(caseId, [item, ...plans], storage);
}

export function renamePlan(caseId, id, name, plans = readPlans(caseId), storage = globalThis.sessionStorage) {
  return persist(caseId, plans.map((plan) => plan.id === id ? { ...plan, name } : plan), storage);
}

export function deletePlan(caseId, id, plans = readPlans(caseId), storage = globalThis.sessionStorage) {
  return persist(caseId, plans.filter((plan) => plan.id !== id), storage);
}

export function comparePlans(plans) {
  return plans.map(({ id, name, tumorIds, marginMm, result }) => ({
    id, name, tumorIds, marginMm,
    resectedVolumeCm3: result.resected_volume_cm3,
    remainingVolumeCm3: result.remaining_volume_cm3,
    remainingPercent: result.remaining_percent
  }));
}
