import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, BookmarkPlus, Check, GitCompare, Loader2, Trash2 } from 'lucide-react';
import ThreeViewport from './ThreeViewport';
import { fetchSurgeryData, simulateResection } from '../services/api';
import { comparePlans, deletePlan, readPlans, renamePlan, savePlan } from '../services/scenarios';

const fmt = (value) => Number.isFinite(Number(value)) ? Number(value).toFixed(1) : '—';

export default function SurgicalSimulator({ caseId, structuresAvailable, structureStates, digitalTwin }) {
  const [data, setData] = useState(null);
  const [selectedTumors, setSelectedTumors] = useState([]);
  const [margin, setMargin] = useState(5);
  const [view, setView] = useState('plan');
  const [result, setResult] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');
  const comparisons = useMemo(() => comparePlans(plans), [plans]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setResult(null);
    setData(null);
    setSelectedTumors([]);
    setPlans(readPlans(caseId));
    fetchSurgeryData(caseId).then((next) => {
      if (!active) return;
      setData(next);
      setSelectedTumors(next.tumors?.length ? [next.tumors[0].tumor_id] : []);
    }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [caseId]);

  useEffect(() => {
    if (!caseId || !selectedTumors.length) {
      setResult(null);
      setCalculating(false);
      if (caseId) setError('Select at least one tumor to calculate a resection estimate.');
      return undefined;
    }
    let active = true;
    setCalculating(true);
    const timer = setTimeout(() => {
      simulateResection(caseId, selectedTumors, margin)
        .then((next) => { if (active) { setResult(next); setError(''); } })
        .catch((err) => { if (active) { setResult(null); setError(err.message); } })
        .finally(() => { if (active) setCalculating(false); });
    }, 180);
    return () => { active = false; clearTimeout(timer); };
  }, [caseId, selectedTumors.join(','), margin]);

  const persist = (next) => setPlans(next);
  const saveCurrent = () => {
    if (!result) return;
    persist(savePlan(caseId, {
      name: `Plan ${plans.length + 1}`,
      tumorIds: selectedTumors,
      marginMm: margin,
      result,
      createdAt: new Date().toISOString()
    }, plans));
  };
  const toggleTumor = (id) => setSelectedTumors((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id].sort((a, b) => a - b));
  const currentPreview = result ? { tumorIds: selectedTumors, marginMm: margin, view } : null;

  return (
    <section className="surgery-workspace animate-fadeIn">
      <div className="surgery-heading">
        <div>
          <div className="surgery-eyebrow"><Activity size={14} /> LIVERINTEL PLANNING WORKSPACE</div>
          <h2>Virtual Liver Surgery Simulator</h2>
          <p>Explore a hypothetical tumor resection using this case’s segmented anatomy.</p>
        </div>
        <div className="surgery-case-pill"><span /> {caseId}</div>
      </div>

      {loading ? <div className="surgery-state"><Loader2 className="spin" /> Loading patient segmentation and tumor regions…</div> : null}
      {!loading && (!data?.available) ? (
        <div className="surgery-state surgery-empty"><AlertTriangle /> <div><strong>Simulation data unavailable</strong><p>{error || 'This case needs both a liver segmentation and at least one tumor region.'}</p></div></div>
      ) : null}
      {error && data?.available ? <div className="surgery-error"><AlertTriangle size={16} /> {error}</div> : null}

      {!loading && data?.available && <>
        <div className="surgery-layout">
          <div className="surgery-view-column">
            <div className="surgery-view-tabs" aria-label="Anatomy display mode">
              {[['before', 'Original anatomy'], ['plan', 'Proposed resection'], ['post', 'Remaining liver']].map(([key, label]) => (
                <button key={key} className={view === key ? 'selected' : ''} onClick={() => setView(key)}>{label}</button>
              ))}
              {calculating && <span className="surgery-calculating"><Loader2 className="spin" size={14} /> Updating estimate</span>}
            </div>
            <ThreeViewport
              caseId={caseId}
              structuresAvailable={structuresAvailable}
              structureStates={structureStates}
              selectedStructure={null}
              onSelectStructure={() => {}}
              surgeryPreview={currentPreview}
            />
            <div className="surgery-legend">
              <span><i className="legend-original" />Original segmented anatomy</span>
              <span><i className="legend-region" />Proposed resection region</span>
              <span><i className="legend-tumor" />Selected tumor</span>
              <span className="surgery-controls-hint">Drag to rotate · scroll to zoom · right drag to pan</span>
            </div>
          </div>

          <aside className="surgery-panel">
            <div className="surgery-panel-title"><div><span className="surgery-step">01</span><h3>Define resection</h3></div><span className="surgery-live"><i /> LIVE ESTIMATE</span></div>
            <label className="surgery-label">Tumor regions <span>{selectedTumors.length} selected</span></label>
            <div className="surgery-tumors">
              {data.tumors.map((tumor) => <label key={tumor.tumor_id} className={`surgery-tumor ${selectedTumors.includes(tumor.tumor_id) ? 'checked' : ''}`}>
                <input type="checkbox" checked={selectedTumors.includes(tumor.tumor_id)} onChange={() => toggleTumor(tumor.tumor_id)} />
                <span className="surgery-check"><Check size={12} /></span>
                <span className="surgery-tumor-info"><strong>Lesion {String(tumor.tumor_id).padStart(2, '0')}</strong><small>{fmt(tumor.volume_cm3)} cm³ · {tumor.voxel_count.toLocaleString()} voxels</small></span>
                <span className="surgery-tumor-loc">{tumor.centroid_mm ? `X ${fmt(tumor.centroid_mm.x)} · Y ${fmt(tumor.centroid_mm.y)} · Z ${fmt(tumor.centroid_mm.z)} mm` : 'Location unavailable'}</span>
              </label>)}
            </div>
            <div className="surgery-margin-row"><label className="surgery-label" htmlFor="margin">Resection margin</label><strong>{margin.toFixed(1)} <small>mm</small></strong></div>
            <input id="margin" className="surgery-range" type="range" min="0" max="30" step="0.5" value={margin} onChange={(event) => setMargin(Number(event.target.value))} />
            <div className="surgery-range-labels"><span>0 mm</span><span>30 mm</span></div>

            <div className="surgery-stats">
              <div className="surgery-stat"><span>Pre-resection liver volume</span><strong>{fmt(result?.liver_volume_cm3 ?? data.liver_volume_cm3)} <small>cm³</small></strong></div>
              <div className="surgery-stat"><span>Estimated resected</span><strong className="orange">{fmt(result?.resected_volume_cm3)} <small>cm³</small></strong></div>
              <div className="surgery-stat"><span>Estimated remaining</span><strong className="mint">{fmt(result?.remaining_volume_cm3)} <small>cm³</small></strong></div>
              <div className="surgery-stat"><span>Remaining liver</span><strong>{fmt(result?.remaining_percent)} <small>%</small></strong></div>
            </div>
            <div className="surgery-volume-compare">
              <div className="surgery-volume-head"><span>Volume comparison</span><span>100% total</span></div>
              <div className="surgery-volume-bar" role="img" aria-label={`${fmt(result?.remaining_percent)} percent estimated liver volume remaining`}>
                <span className="volume-remaining" style={{ width: `${Math.max(0, Math.min(100, result?.remaining_percent || 0))}%` }} />
                <span className="volume-resected" style={{ width: `${Math.max(0, Math.min(100, 100 - (result?.remaining_percent || 0)))}%` }} />
              </div>
              <div className="surgery-volume-key"><span><i className="legend-original" />Remaining</span><span><i className="legend-region" />Resected</span></div>
            </div>
            <button className="surgery-save-button" onClick={saveCurrent} disabled={!result || calculating}><BookmarkPlus size={16} /> Save this scenario</button>
            <div className="surgery-method-note">Voxel estimate · {data.voxel_spacing_mm.map((n) => `${fmt(n)} mm`).join(' × ')} spacing</div>
          </aside>
        </div>

        <div className="surgery-plans glass-panel">
          <div className="surgery-plans-heading"><div><span className="surgery-step">02</span><div><h3>Scenario comparison</h3><p>Saved in this browser for {caseId}; source patient data is unchanged.</p></div></div><span className="surgery-count">{plans.length} {plans.length === 1 ? 'SCENARIO' : 'SCENARIOS'}</span></div>
          {plans.length === 0 ? <div className="surgery-plans-empty"><GitCompare size={17} /><span>Save a simulation to begin comparing surgical scenarios.</span></div> : <div className="surgery-table-wrap">
            <table className="surgery-table"><thead><tr><th>Scenario</th><th>Selected lesions</th><th>Margin</th><th>Resected</th><th>Remaining</th><th>Remaining liver</th><th aria-label="Actions" /></tr></thead><tbody>
              {comparisons.map((plan) => <tr key={plan.id}>
                <td><input className="surgery-plan-name" aria-label="Scenario name" value={plan.name} onChange={(event) => persist(renamePlan(caseId, plan.id, event.target.value, plans))} /></td>
                <td>{plan.tumorIds.map((id) => `L${id}`).join(', ')}</td><td>{fmt(plan.marginMm)} mm</td><td className="orange">{fmt(plan.resectedVolumeCm3)} cm³</td><td className="mint">{fmt(plan.remainingVolumeCm3)} cm³</td>
                <td><div className="surgery-table-percent"><span>{fmt(plan.remainingPercent)}%</span><div><i style={{ width: `${Math.max(0, Math.min(100, plan.remainingPercent))}%` }} /></div></div></td>
                <td><button className="surgery-icon-button" aria-label={`Delete ${plan.name}`} onClick={() => persist(deletePlan(caseId, plan.id, plans))}><Trash2 size={15} /></button></td>
              </tr>)}
            </tbody></table>
          </div>}
          <div className="surgery-disclaimer"><AlertTriangle size={14} /> {data.disclaimer} Estimated resection region is formed by the selected tumor voxels expanded by the proposed margin, then clipped to the segmented liver. No clinical recommendation is implied.</div>
        </div>
      </>}
    </section>
  );
}
