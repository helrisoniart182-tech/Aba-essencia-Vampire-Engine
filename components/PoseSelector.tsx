
import React, { useState } from 'react';
import { generatePoseFromText } from '../services/geminiService';

interface PoseCategory {
  name: string;
  poses: string[];
}

const POSE_CATEGORIES: PoseCategory[] = [
  {
    name: "Dinâmicas & Ação",
    poses: ["Pose-A", "Pose-T", "Pouso Heroico", "Corrida de Sombras", "Investida", "Salto Parkour", "Agachamento Tático"]
  },
  {
    name: "Retratos & Clássicas",
    poses: ["Sentado em Trono", "Olhando sobre o Ombro", "Braços Cruzados", "Deitado de Lado", "Meditação", "Contra-luz"]
  },
  {
    name: "Anatomia Profana (+18)",
    poses: ["Spread Eagle", "Curvada para Frente", "De Quatro", "Glúteos para Cima", "Exposição Agachada", "Sentada pernas abertas"]
  }
];

interface PoseSelectorProps {
  selectedPose: string | null;
  onSelectPose: (pose: string | null) => void;
}

const PoseSelector: React.FC<PoseSelectorProps> = ({ selectedPose, onSelectPose }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [poseInput, setPoseInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGeneratePose = async () => {
    if (!poseInput.trim()) return;
    setIsGenerating(true);
    try {
      const generated = await generatePoseFromText(poseInput);
      onSelectPose(generated);
      setPoseInput('');
      setIsExpanded(false);
    } catch (e) {
      alert("Erro ao processar pose.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em]">Módulo de Pose</h3>
        <button onClick={() => setIsExpanded(!isExpanded)} className="text-[9px] font-black text-red-600 uppercase tracking-widest hover:text-white transition-colors">
          {isExpanded ? '[ Fechar ]' : '[ Selecionar Catalogada ]'}
        </button>
      </div>

      <div className="flex gap-2 bg-black/60 p-1 rounded-xl border border-white/5">
        <input value={poseInput} onChange={(e) => setPoseInput(e.target.value)} placeholder="Descreva a pose..." className="flex-grow bg-transparent px-4 py-2 text-[10px] text-white outline-none font-mono" />
        <button onClick={handleGeneratePose} disabled={isGenerating || !poseInput.trim()} className="px-4 py-2 bg-red-600 text-white text-[9px] font-black uppercase rounded-lg hover:brightness-110 disabled:opacity-30">
          {isGenerating ? '...' : 'GERAR'}
        </button>
      </div>

      {selectedPose && !isExpanded && (
        <div className="flex justify-center">
          <div className="px-4 py-1.5 rounded-lg bg-red-600/20 border border-red-600/40 text-red-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-3">
            <span className="truncate max-w-[150px]">{selectedPose}</span>
            <button onClick={() => onSelectPose(null)} className="hover:text-white">✕</button>
          </div>
        </div>
      )}

      {isExpanded && (
        <div className="space-y-4 p-4 bg-black/80 rounded-2xl border border-white/5 animate-in slide-in-from-top-2 duration-300 max-h-[300px] overflow-y-auto">
          {POSE_CATEGORIES.map((cat) => (
            <div key={cat.name} className="space-y-2">
              <h4 className="text-[8px] font-black text-white/30 uppercase tracking-widest border-b border-white/5 pb-1">{cat.name}</h4>
              <div className="flex flex-wrap gap-2">
                {cat.poses.map((pose) => (
                  <button key={pose} onClick={() => { onSelectPose(pose); setIsExpanded(false); }} className={`px-2 py-1.5 rounded text-[9px] font-bold uppercase transition-all border ${selectedPose === pose ? 'bg-red-600 text-white border-red-600' : 'bg-white/5 text-white/40 border-white/10 hover:border-red-600'}`}>
                    {pose}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PoseSelector;
