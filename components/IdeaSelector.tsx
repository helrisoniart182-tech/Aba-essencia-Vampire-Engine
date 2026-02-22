
import React, { useState, useRef, useEffect } from 'react';
import { generateSynthesisPrompt, getRandomScannerIdeas, searchGlobalTrends } from '../services/geminiService';

const STYLES = [
  'Fotorrealista', 'Cyberpunk', 'Gótico', 'Pintura a Óleo', 'Aquarela', 'Anime Anos 90', 'Arte Conceitual', 'Steampunk', 'Fantasia Épica', 'Noir', 'Vitoriano', 'Art Deco'
];

interface IdeaSelectorProps {
  onIdeaGenerated: (idea: string, styles: string[], forceRealism?: boolean, isNakedMode?: boolean) => void;
  onImageSelected: (file: File) => void;
  onPoseSelected: (file: File) => void;
  onBackgroundSelected: (file: File) => void; 
  previewUrl: string | null;
  posePreviewUrl: string | null;
  backgroundPreviewUrl: string | null; 
  onResetImage: () => void;
  onResetPose: () => void;
  onResetBackground: () => void; 
  isLoading: boolean;
}

const IdeaSelector: React.FC<IdeaSelectorProps> = ({ 
  onIdeaGenerated, onImageSelected, onPoseSelected, onBackgroundSelected,
  previewUrl, posePreviewUrl, backgroundPreviewUrl,
  onResetImage, onResetPose, onResetBackground, isLoading 
}) => {
  const [text, setText] = useState('');
  const [masterPromptPreview, setMasterPromptPreview] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isRandomizing, setIsRandomizing] = useState(false);
  const [randomIdeas, setRandomIdeas] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  
  const [isSearchingTrends, setIsSearchingTrends] = useState(false);
  const [trendResult, setTrendResult] = useState<{text: string, sources: any[]} | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const poseInputRef = useRef<HTMLInputElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      handleManualSynthesize();
    }, 5000);
    return () => clearTimeout(timer);
  }, [text, selectedStyles]);

  const handleManualSynthesize = async () => {
    const ideaForPreview = `${text} ${selectedStyles.length > 0 ? 'Estilos: ' + selectedStyles.join(', ') : ''}`.trim();
    if (ideaForPreview.length > 10 && !isSynthesizing) {
      setIsSynthesizing(true);
      try {
        const res = await generateSynthesisPrompt(undefined, ideaForPreview, 0.7);
        setMasterPromptPreview(res.mainPrompt);
      } catch (e) {} finally { setIsSynthesizing(false); }
    }
  };

  const handleRandomize = async () => {
    setIsRandomizing(true);
    setRandomIdeas([]);
    try {
      // getRandomScannerIdeas uses googleSearch tool
      const ideas = await getRandomScannerIdeas(text || "Vanguarda artística 2025");
      setRandomIdeas(ideas);
    } catch (e) {} finally { setIsRandomizing(false); }
  };

  const handleSearchTrends = async () => {
    if (!text.trim()) return;
    setIsSearchingTrends(true);
    setTrendResult(null);
    try {
      // searchGlobalTrends uses googleSearch tool
      const result = await searchGlobalTrends(text);
      setTrendResult(result);
    } catch (e) {
      alert("Falha na sincronização com a teia neural mundial.");
    } finally {
      setIsSearchingTrends(false);
    }
  };

  const handleToggleStyle = (style: string) => {
    setSelectedStyles(prev => prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]);
  };

  const handleSubmit = (options: { forceRealism?: boolean; isNakedMode?: boolean } = {}) => {
    const { forceRealism = false, isNakedMode = false } = options;
    if ((text.trim() || previewUrl || posePreviewUrl || backgroundPreviewUrl || selectedStyles.length > 0) && !isLoading) {
      onIdeaGenerated(text, selectedStyles, forceRealism, isNakedMode);
    }
  };

  return (
    <div className="w-full space-y-12 animate-in fade-in duration-700 text-white">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { id: 'main', label: 'Identidade', state: previewUrl, ref: fileInputRef, onSelect: onImageSelected, onReset: onResetImage },
              { id: 'pose', label: 'Corpo & Pose', state: posePreviewUrl, ref: poseInputRef, onSelect: onPoseSelected, onReset: onResetPose },
              { id: 'bg', label: 'Domínio', state: backgroundPreviewUrl, ref: backgroundInputRef, onSelect: onBackgroundSelected, onReset: onResetBackground },
            ].map((input) => (
              <div key={input.id} className="space-y-4">
                <span className="text-[10px] uppercase font-mono font-black opacity-30 tracking-[0.3em] block text-center">{input.label}</span>
                <input type="file" ref={input.ref} onChange={(e) => e.target.files?.[0] && input.onSelect(e.target.files[0])} className="hidden" accept="image/*" />
                <div onClick={() => !isLoading && input.ref.current?.click()} className={`aspect-square relative border-2 border-dashed rounded-[3rem] overflow-hidden bg-black/60 cursor-pointer transition-all ${input.state ? 'border-red-600' : 'border-white/5 hover:border-red-600/30'}`}>
                  {input.state ? (
                    <img src={input.state} className="w-full h-full object-cover" alt={input.label} />
                  ) : (
                    <div className="flex items-center justify-center h-full opacity-10"><span className="text-4xl">+</span></div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4 bg-black/60 p-10 rounded-[3.5rem] border border-white/5 shadow-2xl">
            <h3 className="text-[11px] font-mono uppercase font-black opacity-30 tracking-[0.4em] text-center mb-6">Linhagem Estética</h3>
            <div className="flex flex-wrap justify-center gap-3">
              {STYLES.map(style => (
                <button key={style} onClick={() => handleToggleStyle(style)} className={`px-6 py-3 text-[10px] font-bold uppercase rounded-xl border transition-all ${selectedStyles.includes(style) ? 'bg-red-600 text-white border-red-600' : 'bg-black/40 text-white/20 border-white/5 hover:text-white'}`}>{style}</button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <label className="text-[11px] font-mono uppercase font-black opacity-40 text-red-600">Diretrizes de Reengenharia</label>
              <div className="flex gap-4">
                <button onClick={handleSearchTrends} disabled={isSearchingTrends || !text.trim()} className="text-[10px] font-black text-cyan-400 bg-cyan-950/20 px-6 py-2 rounded-xl border border-cyan-500/30 hover:bg-cyan-500 hover:text-white transition-all">
                  {isSearchingTrends ? 'Buscando...' : 'Pesquisar Web 🔍'}
                </button>
                <button onClick={() => handleSubmit({ isNakedMode: true })} className="text-[10px] font-black text-purple-400 bg-purple-950/20 px-6 py-2 rounded-xl border border-purple-500/30">Naked</button>
                <button onClick={() => handleSubmit({ forceRealism: true })} className="text-[10px] font-black text-cyan-400 bg-cyan-950/20 px-6 py-2 rounded-xl border border-cyan-500/30">Realismo RAW</button>
                <button onClick={handleRandomize} disabled={isRandomizing} className="text-[10px] font-black text-white bg-red-600/10 px-6 py-2 rounded-xl border border-red-600/20">🎲 Sorteio</button>
              </div>
            </div>
            
            {randomIdeas.length > 0 && (
              <div className="flex flex-wrap gap-2 px-2 animate-in slide-in-from-top-2">
                {randomIdeas.map((idea, i) => (
                  <button key={i} onClick={() => setText(idea)} className="text-[9px] bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all italic">↳ {idea}</button>
                ))}
              </div>
            )}

            <textarea value={text} onChange={(e) => setText(e.target.value)} className="w-full h-48 p-12 bg-black/80 border border-white/5 text-white text-2xl rounded-[4rem] outline-none shadow-inner resize-none leading-tight" placeholder="Descreva a fusão visual..." />
            
            {trendResult && (
              <div className="p-8 bg-cyan-950/20 border border-cyan-500/20 rounded-[2.5rem] animate-in slide-in-from-top-4 space-y-4 shadow-xl">
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Grounding: Tendências da Web</span>
                    <button onClick={() => setTrendResult(null)} className="text-cyan-400/50 hover:text-cyan-400">✕</button>
                 </div>
                 <p className="text-sm text-white/70 leading-relaxed font-mono">{trendResult.text}</p>
                 <div className="flex flex-wrap gap-2 pt-2">
                    {trendResult.sources.map((s, i) => (
                      <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="text-[9px] bg-cyan-900/40 border border-cyan-500/20 px-3 py-1 rounded-lg text-cyan-300 hover:bg-cyan-500 hover:text-white transition-all truncate max-w-[200px]">
                        🔗 {s.title}
                      </a>
                    ))}
                 </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 h-full">
          <div className="h-full bg-black/60 border border-white/5 rounded-[4rem] p-12 flex flex-col space-y-10 border-l-8 border-l-red-600">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-black uppercase tracking-widest text-red-600">Blueprint Preview</h3>
              <button onClick={handleManualSynthesize} disabled={isSynthesizing} className="text-[8px] font-black text-cyan-400 border border-cyan-500/20 px-3 py-1 rounded hover:bg-cyan-500 hover:text-white transition-all">FORÇAR_SINC ⟲</button>
            </div>
            <div className="flex-grow">
              <textarea value={masterPromptPreview} readOnly className="w-full h-full bg-transparent border-none text-[13px] font-mono text-white/50 leading-loose resize-none outline-none italic" placeholder="Aguardando injeção..." />
            </div>
            <button onClick={() => handleSubmit()} disabled={isLoading} className={`w-full py-12 font-black uppercase tracking-[0.8em] text-2xl rounded-[3rem] transition-all ${isLoading ? 'bg-white/5 opacity-40' : 'bg-red-600 text-white hover:scale-105 shadow-2xl'}`}>{isLoading ? '...' : 'FUSIONAR'}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdeaSelector;
