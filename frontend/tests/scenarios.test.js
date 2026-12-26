import test from 'node:test';
import assert from 'node:assert/strict';
import { comparePlans, deletePlan, readPlans, renamePlan, savePlan } from '../src/services/scenarios.js';

function storageMock() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
}

test('scenario plans are case-scoped and support create, rename, compare, and delete', () => {
  const storage = storageMock();
  const first = savePlan('case-a', { id: 'p1', name: 'Baseline', tumorIds: [1], marginMm: 3, result: {
    resected_volume_cm3: 4, remaining_volume_cm3: 96, remaining_percent: 96
  } }, [], storage);
  const second = savePlan('case-a', { id: 'p2', name: 'Wider', tumorIds: [1, 2], marginMm: 8, result: {
    resected_volume_cm3: 11, remaining_volume_cm3: 89, remaining_percent: 89
  } }, first, storage);
  assert.equal(readPlans('case-a', storage).length, 2);
  assert.equal(readPlans('case-b', storage).length, 0);
  assert.equal(comparePlans(second)[1].remainingPercent, 96);
  const renamed = renamePlan('case-a', 'p1', 'Conservative', second, storage);
  assert.equal(renamed.find((plan) => plan.id === 'p1').name, 'Conservative');
  const deleted = deletePlan('case-a', 'p2', renamed, storage);
  assert.deepEqual(deleted.map((plan) => plan.id), ['p1']);
  assert.equal(readPlans('case-a', storage).length, 1);
});
