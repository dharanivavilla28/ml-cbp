import React from 'react';
import { Eye, EyeOff, Layers, Box, Check } from 'lucide-react';

const STRUCTURE_LABELS = {
  liver: { name: 'Liver Parenchyme', color: '#DC2626', desc: 'Organ anatomical envelope' },
  tumor: { name: 'Tumor Nodules', color: '#EA580C', desc: 'Metastatic lesions' },
  hepatic_vessels: { name: 'Hepatic Vessels', color: '#2563EB', desc: 'Venous drainage tree' },
  portal_vessels: { name: 'Portal Vessels', color: '#9333EA', desc: 'Inflow venous tree' }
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
    <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-heading">
              Anatomical Structures
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono font-medium">
            {structuresAvailable.length} Loaded
          </span>
        </div>

        <div className="space-y-3">
          {['liver', 'tumor', 'hepatic_vessels', 'portal_vessels'].map((structKey) => {
            const isAvailable = structuresAvailable.includes(structKey);
            const state = structureStates[structKey] || { visible: true, opacity: 0.8, wireframe: false };
            const info = STRUCTURE_LABELS[structKey];
            const isSelected = selectedStructure === structKey;

            return (
              <div
                key={structKey}
                onClick={() => isAvailable && onSelectStructure(structKey)}
                className={`p-3.5 rounded-lg border transition-all ${
                  !isAvailable
                    ? 'opacity-40 border-slate-100 bg-slate-50 cursor-not-allowed'
                    : isSelected
                    ? 'border-teal-600 bg-teal-50/50 shadow-xs cursor-pointer'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 cursor-pointer'
                }`}
              >
                {/* Header: Checkbox + Name + Color Swatch */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    {/* Checkbox */}
                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleVisibility(structKey);
                      }}
                      className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                        state.visible && isAvailable
                          ? 'bg-teal-600 border-teal-600 text-white'
                          : 'border-slate-300 bg-white text-transparent'
                      }`}
                    >
                      {state.visible && isAvailable && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    {/* Color Swatch Dot */}
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-xs"
                      style={{ backgroundColor: info.color }}
                    />

                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        {info.name}
                      </h4>
                      <p className="text-[10px] text-slate-500">{info.desc}</p>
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
                      className={`p-1 rounded-md border transition-all ${
                        state.wireframe
                          ? 'bg-teal-50 text-teal-700 border-teal-300'
                          : 'bg-white text-slate-500 border-slate-200 hover:text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Opacity Slider */}
                {isAvailable && state.visible && (
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-2.5">
                    <span className="text-[10px] text-slate-500 uppercase font-mono w-11 font-medium">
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
                    <span className="text-[10px] font-mono text-teal-700 font-semibold w-8 text-right">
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
