
import React, { useState } from 'react';

interface Essence {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const ESSENCES: Essence[] = [
  { id: "eerie", name: "Inquietante (Eerie)", description: "Atmosfera desconfortável e surreal", icon: "👁️" },
  { id: "creep", name: "Rastejante (Creep)", description: "Sensação de estar sendo observado", icon: "🕷️" },
  { id: "gory", name: "Visceral (Gory)", description: "Detalhes explícitos e sangrentos", icon: "🩸" },
  { id: "eldritch", name: "Abissal (Eldritch)", description: "Horror cósmico e incompreensível", icon: "🐙" },
  { id: "ghostly", name: "Espectral", description: "Vultos, névoa e presenças imateriais", icon: "👻" },
  { id: "jumpscare", name: "Choque Visual", description: "Elementos de susto repentino e agressivo", icon: "😱" },
  { id: "psychological", name: "Terror Psicológico", description: "Distorção da realidade e medo mental", icon: "🧠" },
  { id: "decay", name: "Decadência", description: "Podridão, ruína e fim da vida", icon: "💀" }
];

interface AtmosphereSelectorProps {
  selectedEssences: string[];
  onToggleEssence: (id: string) => void;
}

const AtmosphereSelector: React.FC<AtmosphereSelectorProps> = ({ selectedEssences, onToggleEssence }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_#ef4444] ${selectedEssences.length > 0 ? 'bg-red-500 shadow-red-500 animate-pulse' : 'bg-red-900'}`}></div>
          <h3 className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em]">Essência do Pesadelo (Horror)</h3>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[9px] font-black text-slate-500 hover:text-red-500 uppercase tracking-widest transition-colors flex items-center gap-2"
        >
          {isExpanded ? '[ Selar Pesadelo ]' : '[ Abrir Abismo ]'}
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {selectedEssences.length > 0 && !isExpanded && (
        <div className="flex flex-wrap justify-center gap-2 animate-in fade-in zoom-in-95 duration-300">
          {selectedEssences.map(id => {
            const essence = ESSENCES.find(e => e.id === id);
            return (
              <div key={id} className="px-3 py-1.5 rounded-lg bg-red-950/20 border border-red-500/30 text-red-400 text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                <span>{essence?.name}</span>
                <button onClick={() => onToggleEssence(id)} className="hover:text-white transition-colors">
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
        <div className="p-6 bg-horror-black/60 rounded-[2rem] border border-red-900/20 animate-in slide-in-from-top-4 fade-in duration-500">
          <div className="grid grid-cols-2 gap-3">
            {ESSENCES.map((essence) => (
              <button
                key={essence.id}
                onClick={() => onToggleEssence(essence.id)}
                className={`
                  p-4 rounded-2xl text-left transition-all border group relative overflow-hidden
                  ${selectedEssences.includes(essence.id)
                    ? 'bg-red-950/40 text-white border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' 
                    : 'bg-horror-obsidian/60 text-slate-500 border-red-900/5 hover:border-red-500/30'
                  }
                `}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className={`text-[9px] font-black uppercase tracking-widest ${selectedEssences.includes(essence.id) ? 'text-red-400' : 'group-hover:text-red-500'}`}>
                    {essence.name}
                  </h4>
                  <span className="text-sm">{essence.icon}</span>
                </div>
                <p className="text-[8px] font-medium leading-tight opacity-60">
                  {essence.description}
                </p>
                {selectedEssences.includes(essence.id) && (
                  <div className="absolute inset-0 bg-red-500/5 animate-pulse pointer-events-none"></div>
                )}
              </button>
            ))}
          </div>
          
          <div className="pt-6 mt-4 border-t border-red-900/10 flex justify-center gap-4">
             <button 
              onClick={() => ESSENCES.forEach(e => { if(selectedEssences.includes(e.id)) onToggleEssence(e.id); })}
              className="text-[8px] font-black text-slate-600 hover:text-red-500 uppercase tracking-widest transition-colors"
            >
              [ Limpar Horror ]
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AtmosphereSelector;