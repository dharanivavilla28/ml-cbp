import React from 'react';
import { Eye, EyeOff, Layers, Box, Check } from 'lucide-react';

const STRUCTURE_LABELS = {
  liver: { name: 'Liver Parenchyme', color: '#EF4444', desc: 'Organ anatomical envelope' },
  tumor: { name: 'Tumor Nodules', color: '#FF5A5F', desc: 'Metastatic lesions' },
  hepatic_vessels: { name: 'Hepatic Vessels', color: '#3B82F6', desc: 'Venous drainage tree' },
  portal_vessels: { name: 'Portal Vessels', color: '#A855F7', desc: 'Inflow venous tree' }
};

export default function StructureControls({
  structuresAvailable = [],
  structureStates,
  onToggleVisibility,
  onChangeOpacity,
  onToggleWireframe,
  selectedStructure,
  onSelectStructure
}) {
  return (
    <div className="glass-panel p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">
              Anatomical Structures
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {structuresAvailable.length} Loaded
          </span>
        </div>

        <div className="space-y-4">
          {['liver', 'tumor', 'hepatic_vessels', 'portal_vessels'].map((structKey) => {
            const isAvailable = structuresAvailable.includes(structKey);
            const state = structureStates[structKey] || { visible: true, opacity: 0.8, wireframe: false };
            const info = STRUCTURE_LABELS[structKey];
            const isSelected = selectedStructure === structKey;

            return (
              <div
                key={structKey}
                onClick={() => isAvailable && onSelectStructure(structKey)}
                className={`p-3.5 rounded-xl border transition-all ${
                  !isAvailable
                    ? 'opacity-40 border-slate-800 bg-slate-950/40 cursor-not-allowed'
                    : isSelected
                    ? 'border-cyan-500 bg-slate-900/90 shadow-md shadow-cyan-500/10 cursor-pointer'
                    : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700 cursor-pointer'
                }`}
              >
                {/* Header: Checkbox + Name + Color Swatch */}
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2.5">
                    {/* Checkbox */}
                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleVisibility(structKey);
                      }}
                      className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${
                        state.visible && isAvailable
                          ? 'bg-cyan-500 border-cyan-400 text-slate-950'
                          : 'border-slate-700 bg-slate-900 text-slate-600'
                      }`}
                    >
                      {state.visible && isAvailable && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    {/* Color Swatch Dot */}
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0 shadow-sm"
                      style={{ backgroundColor: info.color }}
                    />

                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">
                        {info.name}
                      </h4>
                      <p className="text-[10px] text-slate-400">{info.desc}</p>
                    </div>
                  </div>

                  {/* Wireframe toggle icon */}
                  {isAvailable && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWireframe(structKey);
                      }}
                      title="Toggle Wireframe Mesh"
                      className={`p-1.5 rounded-lg border transition-all ${
                        state.wireframe
                          ? 'bg-cyan-950 text-cyan-400 border-cyan-700'
                          : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Opacity Slider */}
                {isAvailable && state.visible && (
                  <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center gap-3">
                    <span className="text-[10px] text-slate-400 uppercase font-mono w-12">
                      Opacity
                    </span>
                    <input
                      type="range"
                      min="0.05"
                      max="1.0"
                      step="0.05"
                      value={state.opacity}
                      onChange={(e) => {
                        e.stopPropagation();
                        onChangeOpacity(structKey, parseFloat(e.target.value));
                      }}
                      className="flex-1"
                    />
                    <span className="text-[10px] font-mono text-cyan-400 w-8 text-right">
                      {Math.round(state.opacity * 100)}%
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
