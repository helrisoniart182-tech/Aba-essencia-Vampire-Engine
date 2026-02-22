
import React, { useState, useEffect } from 'react';

const POSES = ["Contrapposto clássico", "Agachamento tático", "Pose fetal", "Sentada em trono", "Invocação profana", "Pin-up macabra", "Vista de baixo (heroica)", "Deitada de lado (curvas acentuadas)"];
const LOCALS = ["Catedral gótica em ruínas", "Laboratório cyberpunk clandestino", "Floresta carmesim sob névoa", "Câmara de tortura medieval", "Metrópole noir sob chuva", "Nave orgânica biomecânica", "Altar de sacrifício neon"];

interface ScannerTipsProps {
  onInject: (text: string) => void;
}

const ScannerTips: React.FC<ScannerTipsProps> = ({ onInject }) => {
  const [pose, setPose] = useState('');
  const [local, setLocal] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const randomize = () => {
    setPose(POSES[Math.floor(Math.random() * POSES.length)]);
    setLocal(LOCALS[Math.floor(Math.random() * LOCALS.length)]);
    setCopiedId(null);
  };

  useEffect(() => randomize(), []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const tips = [
    { id: 'pose', label: 'Pose', value: pose },
    { id: 'local', label: 'Domínio', value: local }
  ];

  return (
    <div className="glass-panel p-8 rounded-[3rem] border border-white/5 space-y-6 shadow-2xl animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_cyan]"></div>
            <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em]">Injeções Sugeridas (DNA Adicional)</h3>
        </div>
        <button onClick={randomize} className="text-[9px] font-black text-white/20 hover:text-cyan-400 transition-colors uppercase tracking-widest flex items-center gap-2 group">
            Re-rolar Amostras 
            <span className="group-hover:rotate-180 transition-transform duration-500">🎲</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tips.map(tip => {
          const fullText = `${tip.label}: ${tip.value}`;
          const isCopied = copiedId === tip.id;

          return (
            <div key={tip.id} className="p-5 bg-black/40 border border-white/5 rounded-2xl flex justify-between items-center gap-4 group hover:border-cyan-500/30 transition-all shadow-inner">
              <div className="flex flex-col">
                <span className="text-[8px] font-black uppercase opacity-30 tracking-widest mb-1">{tip.label}</span>
                <p className="text-[11px] font-mono text-white/50 italic group-hover:text-white/80 transition-colors">"{tip.value}"</p>
              </div>
              
              <div className="flex gap-2 shrink-0">
                {/* BOTÃO COPIAR */}
                <button 
                  onClick={() => handleCopy(fullText, tip.id)} 
                  className={`p-2.5 rounded-xl transition-all border ${isCopied ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
                >
                  {isCopied ? '✓' : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m-3 8h3m-3 4h3" />
                    </svg>
                  )}
                </button>

                {/* BOTÃO INJETAR */}
                <button 
                  onClick={() => onInject(fullText)} 
                  className="p-2.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500 hover:text-white rounded-xl transition-all shadow-lg"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ScannerTips;
