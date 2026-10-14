import React from 'react';
import { ShieldCheck, Database, Link } from 'lucide-react';

export default function DataProvenance({ metadata }) {
  if (!metadata) return null;

  return (
    <div className="glass-panel p-6 mb-6">
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
        <ShieldCheck className="w-5 h-5 text-cyan-400" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">
          Data Provenance
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
          <span className="block text-slate-500 uppercase mb-1">Dataset</span>
          <span className="text-slate-200 font-semibold">{metadata.dataset_source}</span>
        </div>
        
        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
          <span className="block text-slate-500 uppercase mb-1">Data Type</span>
          <span className="text-slate-200 font-semibold flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            {metadata.provenance_tag}
          </span>
        </div>
        
        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
          <span className="block text-slate-500 uppercase mb-1">Processing</span>
          <span className="text-slate-200 font-semibold">Local research prototype</span>
        </div>
        
        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
          <span className="block text-slate-500 uppercase mb-1">Source Link</span>
          <a 
            href={metadata.dataset_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1.5"
          >
            <Link className="w-3.5 h-3.5" />
            View Collection
          </a>
        </div>
      </div>
    </div>
  );
}
