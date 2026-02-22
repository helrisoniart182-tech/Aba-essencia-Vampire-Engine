
import React, { useState, useEffect } from 'react';
import { PromptAnalysis, LibraryItem, GenerationTips, TipSuggestion } from '../types';
import { generateSynthesisPrompt, getGenerationTips } from '../services/geminiService';
import { saveToLibrary } from '../services/storageService';

interface PromptDisplayProps {
  analysis: PromptAnalysis;
  baseImage?: string | null;
  onBack?: () => void;
  onReEdit?: () => void;
  isMatrixLocked: boolean;
  onUnlock: () => void;
  libraryId?: string;
  onSetAsWallpaper?: (dataUrl: string) => void;
}

const ANATOMY_PRESETS = [
  { label: "Vagina Forense", value: "anatomically correct detailed vulva, labia majora, realistic pink textures, forensic clinical detail" },
  { label: "Seios Pendulares", value: "natural heavy breasts, pendular shape, realistic gravity, detailed areolas" },
  { label: "Física de Pele", value: "raw skin texture, visible pores, natural imperfections, 8k resolution, cinematic skin" }
];

const LIGHTING_PRESETS = [
  { label: "Cinemático Dark", value: "moody cinematic lighting, heavy chiaroscuro, volumetric shadows, rim light" },
  { label: "Neon Glow", value: "vibrant neon lighting, cyber aesthetic, pink and teal reflections" },
  { label: "Soft Studio", value: "soft diffused lighting, flattering shadows, professional photography setup" }
];

const COMPOSITION_PRESETS = [
  { label: "Close-up Extremo", value: "extreme close-up shot, micro details focus, shallow depth of field" },
  { label: "Plano Médio", value: "medium shot, cinematic framing, balanced composition" },
  { label: "Vista de Baixo", value: "low angle shot, heroic perspective, towering presence" }
];

const GENRE_PRESETS = [
  { label: "Gore Gótico", value: "gothic horror aesthetic, dark blood, visceral textures, macabre atmosphere" },
  { label: "Cyber Erotic", value: "erotic cyberpunk style, high tech materials, glossy skin, neon reflections" },
  { label: "Dark Fantasy", value: "dark fantasy illustration, ethereal glow, mystical atmosphere, fine art detail" }
];

export const PromptDisplay: React.FC<PromptDisplayProps> = ({ 
  analysis: initialAnalysis, baseImage, onBack, onReEdit, isMatrixLocked, onUnlock, libraryId, onSetAsWallpaper
}) => {
  const [ptPrompt, setPtPrompt] = useState(initialAnalysis.mainPromptPT);
  const [enPrompt, setEnPrompt] = useState(initialAnalysis.mainPrompt);
  const [userDirective, setUserDirective] = useState('');
  const [topP, setTopP] = useState(0.95);
  const [isSyncing, setIsSyncing] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);
  
  const [anatomy, setAnatomy] = useState(initialAnalysis.subjectAnatomy);
  const [lighting, setLighting] = useState(initialAnalysis.lighting);

  const [tips, setTips] = useState<GenerationTips | null>(null);
  const [isFetchingTips, setIsFetchingTips] = useState(false);
  const [appliedTipsCount, setAppliedTipsCount] = useState(0);

  const loadTips = async (prompt: string) => {
    setIsFetchingTips(true);
    try {
      const t = await getGenerationTips(prompt);
      setTips(t);
    } catch (e) {
      console.error("Erro ao obter dicas.");
    } finally {
      setIsFetchingTips(false);
    }
  };

  useEffect(() => {
    loadTips(initialAnalysis.mainPrompt);
  }, []);

  const syncEngine = async (newDirective?: string, variantPrompt?: string) => {
    if (isMatrixLocked) return;
    setIsSyncing(true);
    try {
      const activeDirective = newDirective || userDirective;
      const context = variantPrompt ? `REFINAR BASEADO NESTA VARIANTE: ${variantPrompt}` : `
        TÍTULO: ${initialAnalysis.title}
        PROMPT_PT_ATUAL: ${ptPrompt}
        DIRETRIZ_ATIVA: ${activeDirective}
        ANATOMIA_CONTEXTO: ${anatomy}
        ILUMINAÇÃO_CONTEXTO: ${lighting}
      `;
      const res = await generateSynthesisPrompt(
        baseImage ? { base64: baseImage, mimeType: 'image/png' } : undefined,
        context,
        topP
      );
      if (res.mainPrompt) {
        setEnPrompt(res.mainPrompt);
        setPtPrompt(res.mainPromptPT);
        if (res.subjectAnatomy) setAnatomy(res.subjectAnatomy);
        if (res.lighting) setLighting(res.lighting);
        
        // Recarregar dicas para o novo prompt
        loadTips(res.mainPrompt);
        setAppliedTipsCount(0);
        setUserDirective(''); 
      }
    } catch (e) {
      console.error("Falha na sincronização neural.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSave = async () => {
    setSaveFeedback(true);
    const updatedAnalysis: PromptAnalysis = {
        ...initialAnalysis,
        mainPrompt: enPrompt,
        mainPromptPT: ptPrompt,
        subjectAnatomy: anatomy,
        lighting: lighting
    };

    const item: LibraryItem = {
        id: libraryId || crypto.randomUUID(),
        timestamp: Date.now(),
        imageData: baseImage || '',
        mimeType: 'image/png',
        analysis: updatedAnalysis
    };

    await saveToLibrary(item);
    setTimeout(() => setSaveFeedback(false), 2000);
  };

  const handleDownload = () => {
    const data = JSON.stringify({
        ...initialAnalysis,
        mainPrompt: enPrompt,
        mainPromptPT: ptPrompt,
        refinement_context: { anatomy, lighting, topP }
    }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VAMPIRE_DNA_${initialAnalysis.title?.replace(/\s+/g, '_') || 'EXPORT'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(enPrompt);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const injectAndSync = (type: string, value: string) => {
    const cleanValue = value.trim();
    const tag = type.toUpperCase();
    const newDirective = userDirective.trim() 
      ? `${userDirective}\n[INJEÇÃO_${tag}]: ${cleanValue}`
      : `[INJEÇÃO_${tag}]: ${cleanValue}`;
    
    setUserDirective(newDirective);
    syncEngine(newDirective);
  };

  const injectHallucination = () => {
    const text = `[DNA_HALUCINATION: ${topP.toFixed(2)}]`;
    setUserDirective(prev => prev.trim() ? `${prev}\n${text}` : text);
  };

  const handleVariantClick = (variant: string) => {
    setEnPrompt(variant);
    syncEngine(undefined, variant);
  };

  const applyTip = (tip: TipSuggestion) => {
    const injectionText = tip.action === 'add'
      ? `[VETOR_ESTÉTICO]: + ${tip.value}`
      : `[VETOR_ESTÉTICO]: ${tip.target} → ${tip.value}`;

    setUserDirective(prev => prev.trim() ? `${prev}\n${injectionText}` : injectionText);
    setAppliedTipsCount(prev => prev + 1);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20 animate-in fade-in">
      {/* Top Header Panel */}
      <div className="glass-panel p-6 rounded-3xl flex justify-between items-center border-l-4 border-vampire-red shadow-xl">
        <div className="flex items-center gap-4">
          <button onClick={onUnlock} className={`p-3 rounded-lg border transition-all ${isMatrixLocked ? 'opacity-40 grayscale' : 'bg-red-600/10 border-red-600 text-red-600 shadow-[0_0_15px_rgba(255,0,0,0.2)]'}`}>
            {isMatrixLocked ? '🔒 BLOQUEADO' : '🔓 SINCRONIZADO'}
          </button>
          <h2 className="text-2xl font-display uppercase tracking-widest">{initialAnalysis.title || 'MATRIZ_ATIVA'}</h2>
        </div>
        <div className="flex gap-4">
          <button onClick={handleDownload} className="btn-grunge" title="Baixar DNA em JSON">Download JSON</button>
          <button onClick={handleSave} className={`btn-grunge primary transition-all ${saveFeedback ? '!bg-green-600 !border-green-500' : ''}`}>
            {saveFeedback ? '✓ Salvo' : 'Salvar Alterações'}
          </button>
          <button onClick={onReEdit} className="btn-grunge">Rescanear</button>
          <button onClick={onBack} className="btn-grunge !text-red-500">Abortar</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Lado Esquerdo: Parâmetros de Refinamento */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top-P Control */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase opacity-40 tracking-widest">Alucinação Neural</span>
              <span className="text-[10px] font-mono text-vampire-red">{topP.toFixed(2)}</span>
            </div>
            <input type="range" min="0" max="1" step="0.01" value={topP} onChange={(e) => setTopP(parseFloat(e.target.value))} className="w-full accent-vampire-red" />
            <div className="flex justify-between items-center">
                <div className="flex gap-4 text-[8px] font-mono opacity-40 uppercase">
                  <span>Foco</span>
                  <span>Caos</span>
                </div>
                <button 
                  onClick={injectHallucination}
                  className="text-[9px] font-black text-cyan-400 bg-cyan-950/20 border border-cyan-500/20 px-2 py-0.5 rounded hover:bg-cyan-500 hover:text-white transition-all shadow-sm"
                >
                  Injetar Config
                </button>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-4">
             <span className="text-[10px] font-black uppercase opacity-40 tracking-widest block border-b border-white/5 pb-2">Plantas Neurais (Variantes)</span>
             <div className="space-y-3">
                {initialAnalysis.promptVariations?.map((v, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleVariantClick(v)}
                    className="w-full p-4 bg-black/40 border border-white/5 rounded-xl text-left hover:border-vampire-red/50 transition-all group"
                  >
                    <span className="text-[8px] font-black uppercase opacity-30 group-hover:text-vampire-red">DNA_VAR_{i+1}</span>
                    <p className="text-[10px] font-mono text-white/50 line-clamp-2 mt-1 leading-relaxed">{v}</p>
                  </button>
                ))}
             </div>
          </div>
          
          <div className="glass-panel p-6 rounded-3xl">
             <span className="text-[10px] font-black uppercase opacity-40 tracking-widest block mb-4">Paleta Extraída</span>
             <div className="flex flex-wrap gap-2">
                {initialAnalysis.colorPalette?.map((c, i) => (
                  <div key={i} className="w-8 h-8 rounded border border-white/10 shadow-lg" style={{ backgroundColor: c }}></div>
                ))}
             </div>
          </div>
        </div>

        {/* Lado Direito: Console de Engenharia */}
        <div className="lg:col-span-9 space-y-6">
          {/* User Directive */}
          <div className="glass-panel p-8 rounded-[2.5rem] bg-vampire-red/5 border-vampire-red/20 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><span className="text-4xl">🧬</span></div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-[11px] font-black uppercase text-vampire-red tracking-[0.3em] animate-pulse">Injeção de Diretriz Mestra</label>
              <div className="flex items-center gap-4">
                {appliedTipsCount > 0 && <span className="text-[9px] font-black text-teal-400 animate-bounce">+{appliedTipsCount} Vetores Injetados</span>}
                <button onClick={() => syncEngine()} disabled={isSyncing} className="btn-grunge primary !py-2 !px-8 !text-[9px]">Sincronizar Refinamento</button>
              </div>
            </div>
            <textarea 
              value={userDirective}
              onChange={(e) => setUserDirective(e.target.value)}
              className="w-full h-32 bg-black/40 border border-white/5 p-6 text-sm font-mono text-white outline-none focus:border-vampire-red/40 rounded-2xl resize-none shadow-inner"
              placeholder="As sugestões de otimização aparecerão aqui ao serem clicadas no painel abaixo..."
            />
          </div>

          <div className="glass-panel p-8 rounded-[2.5rem] space-y-6 border border-white/5 shadow-inner relative">
            <div className="space-y-2">
               <div className="flex justify-between items-center text-[10px] font-black opacity-40 uppercase tracking-widest px-1">
                 <span>Sequência de Prompt Mestre (EN)</span>
                 <div className="flex items-center gap-3">
                    {isSyncing && <span className="text-vampire-red animate-pulse">Processando Pulso Neural...</span>}
                    <button 
                        onClick={copyToClipboard}
                        className={`flex items-center gap-2 px-3 py-1 rounded-md border transition-all ${copyFeedback ? 'bg-green-600/20 border-green-500 text-green-400' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                    >
                        {copyFeedback ? 'COPIADO' : 'COPIAR PROMPT'}
                    </button>
                 </div>
               </div>
               <textarea value={enPrompt} readOnly className="w-full h-40 bg-black/20 p-6 text-xs font-mono text-white/70 border border-white/5 rounded-2xl outline-none resize-none leading-relaxed" />
            </div>
            <div className="space-y-2">
               <span className="text-[10px] font-black opacity-40 uppercase tracking-widest px-1">Essência Narrativa (PT)</span>
               <textarea value={ptPrompt} readOnly className="w-full h-20 bg-transparent p-1 text-lg text-white/80 border-none outline-none resize-none italic font-display tracking-tight" />
            </div>
          </div>

          {/* AI OPTIMIZATION TIPS PANEL */}
          <div className="glass-panel p-8 rounded-[2.5rem] border-t-2 border-teal-500/20 shadow-2xl space-y-6 animate-in slide-in-from-bottom-2">
             <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full shadow-[0_0_8px_teal] animate-pulse"></div>
                    <h3 className="text-[10px] font-black text-teal-400 uppercase tracking-[0.4em]">Vetores de Otimização Estética</h3>
                </div>
                {isFetchingTips && <span className="text-[9px] font-mono text-teal-500 animate-pulse uppercase">Consultando Oráculo...</span>}
             </div>

             {tips ? (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tips.suggestions.map((tip, idx) => (
                    <div key={idx} className="p-4 bg-teal-950/20 border border-teal-500/10 rounded-2xl flex justify-between items-center group hover:border-teal-500/30 transition-all">
                      <div className="space-y-1">
                        <span className="text-[8px] font-black text-teal-500/60 uppercase tracking-widest">{tip.label}</span>
                        <p className="text-[10px] font-mono text-white/70 italic line-clamp-1">
                          {tip.action === 'add' ? `+ ${tip.value}` : `${tip.target} → ${tip.value}`}
                        </p>
                      </div>
                      <button 
                        onClick={() => applyTip(tip)}
                        className="px-3 py-1.5 bg-teal-500 text-white text-[9px] font-black uppercase rounded-lg hover:brightness-110 transition-all shadow-lg"
                      >
                        Injetar
                      </button>
                    </div>
                  ))}
               </div>
             ) : (
               <p className="text-[10px] text-white/20 text-center font-mono uppercase tracking-widest italic py-4">Aguardando análise de estabilidade do prompt...</p>
             )}
          </div>

          {/* Presets Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <span className="text-[10px] font-black uppercase opacity-40 tracking-widest block border-b border-white/5 pb-2">Anatomia Detalhada</span>
              <div className="flex flex-wrap gap-2">
                {ANATOMY_PRESETS.map(p => (
                  <button key={p.label} onClick={() => injectAndSync('Anatomia', p.value)} className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-bold uppercase hover:bg-vampire-red transition-all">
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <span className="text-[10px] font-black uppercase opacity-40 tracking-widest block border-b border-white/5 pb-2">Estilo & Atmosfera</span>
              <div className="flex flex-wrap gap-2">
                {GENRE_PRESETS.map(p => (
                  <button key={p.label} onClick={() => injectAndSync('Estilo', p.value)} className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-bold uppercase hover:bg-blue-600 transition-all">
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <span className="text-[10px] font-black uppercase opacity-40 tracking-widest block border-b border-white/5 pb-2">Configuração de Câmera</span>
              <div className="flex flex-wrap gap-2">
                {COMPOSITION_PRESETS.map(p => (
                  <button key={p.label} onClick={() => injectAndSync('Câmera', p.value)} className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-bold uppercase hover:bg-orange-600 transition-all">
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <span className="text-[10px] font-black uppercase opacity-40 tracking-widest block border-b border-white/5 pb-2">Configuração de Luz</span>
              <div className="flex flex-wrap gap-2">
                {LIGHTING_PRESETS.map(p => (
                  <button key={p.label} onClick={() => injectAndSync('Luz', p.value)} className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-bold uppercase hover:bg-cyan-600 transition-all">
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptDisplay;
