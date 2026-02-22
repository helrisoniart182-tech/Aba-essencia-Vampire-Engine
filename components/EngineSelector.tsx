
import React, { useState } from 'react';

interface Engine {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const ENGINES: Engine[] = [
  { id: "octane", name: "Octane Render", description: "Iluminação global ultra-realista, ray tracing físico", icon: "⚡" },
  { id: "unreal5", name: "Unreal Engine 5", description: "Lumen, Nanite, fidelidade de cinema em tempo real", icon: "🎮" }
];

interface EngineSelectorProps {
  selectedEngines: string[];
  onToggleEngine: (id: string) => void;
}

const EngineSelector: React.FC<EngineSelectorProps> = ({ selectedEngines, onToggleEngine }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_#3b82f6] ${selectedEngines.length > 0 ? 'bg-blue-400 shadow-blue-400 animate-pulse' : 'bg-blue-900'}`}></div>
          <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em]">Engine de Render ({selectedEngines.length})</h3>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[9px] font-black text-slate-500 hover:text-blue-500 uppercase tracking-widest transition-colors flex items-center gap-2"
        >
          {isExpanded ? '[ Fechar ]' : '[ Definir Engine ]'}
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {selectedEngines.length > 0 && !isExpanded && (
        <div className="flex flex-wrap justify-center gap-2 animate-in fade-in zoom-in-95 duration-300">
          {selectedEngines.map(id => {
            const engine = ENGINES.find(e => e.id === id);
            return (
              <div key={id} className="px-3 py-1.5 rounded-lg bg-blue-950/20 border border-blue-500/30 text-blue-400 text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                <span>{engine?.name}</span>
                <button onClick={() => onToggleEngine(id)} className="hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {isExpanded && (
        <div className="p-6 bg-horror-black/60 rounded-[2rem] border border-blue-900/20 animate-in slide-in-from-top-4 fade-in duration-500">
          <div className="grid grid-cols-1 gap-3">
            {ENGINES.map((engine) => (
              <button
                key={engine.id}
                onClick={() => onToggleEngine(engine.id)}
                className={`
                  p-4 rounded-2xl text-left transition-all border group relative
                  ${selectedEngines.includes(engine.id)
                    ? 'bg-blue-950/40 text-white border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
                    : 'bg-horror-obsidian/60 text-slate-500 border-blue-900/5 hover:border-blue-500/30'
                  }
                `}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className={`text-[9px] font-black uppercase tracking-widest ${selectedEngines.includes(engine.id) ? 'text-blue-400' : 'group-hover:text-blue-500'}`}>
                    {engine.name}
                  </h4>
                  <span className="text-sm">{engine.icon}</span>
                </div>
                <p className="text-[8px] font-medium leading-tight opacity-60">
                  {engine.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EngineSelector;
