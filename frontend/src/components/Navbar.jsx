import React from 'react';
import { 
  Activity, 
  Layers, 
  Cpu, 
  BarChart3, 
  BookOpen, 
  Home, 
  ShieldCheck, 
  AlertCircle,
  Scissors
} from 'lucide-react';

export default function Navbar({
  activeTab,
  onSelectTab,
  systemHealth
}) {
  const isHealthy = systemHealth?.status === 'healthy';

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'imaging', label: 'Imaging Workspace', icon: Layers },
    { id: 'clinical', label: 'Clinical Prediction', icon: Cpu },
    { id: 'evaluation', label: 'Model Evaluation', icon: BarChart3 },
    { id: 'methods', label: 'Data & Methods', icon: BookOpen },
    { id: 'surgery', label: 'Surgical Simulator', icon: Scissors }
  ];

  return (
    <header className="bg-white border border-slate-200 px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 rounded-xl shadow-xs">
      {/* Brand & Stage Identity */}
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center shadow-xs flex-shrink-0">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold tracking-tight text-slate-900 font-heading">
              LIVERINTEL
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider bg-teal-50 text-teal-700 border border-teal-200 uppercase">
              Research Platform
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            Clinical &amp; Imaging Intelligence Platform
          </p>
        </div>
      </div>

      {/* Main Persistent Navigation Tabs */}
      <nav className="flex items-center overflow-x-auto gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* System Status Indicator */}
      <div className="flex items-center gap-3">
        <div 
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
            isHealthy 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
              : 'bg-amber-50 border-amber-200 text-amber-700'
          }`}
          title={isHealthy ? 'FastAPI Backend & ML Services Connected' : 'Checking connection...'}
        >
          <span className={`w-2 h-2 rounded-full ${isHealthy ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-[11px] font-mono font-medium">
            {isHealthy ? 'SERVICES ONLINE' : 'CONNECTING...'}
          </span>
        </div>
      </div>
    </header>
  );
}
