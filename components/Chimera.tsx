
import React, { useState, useRef } from 'react';
// Fix: Ensure all missing functions and interfaces are imported
import { generateChimeraPrompt, getRandomBackgroundIdeas, getGenerationTips } from '../services/geminiService';
import { ChimeraBackgroundConfig, GenerationTips, TipSuggestion } from '../types';

interface ImageSlotProps {
  image: { previewUrl: string } | null;
  onImageSelect: (file: File) => void;
  onImageReset: () => void;
  title: string;
  description: string;
}

const ImageSlot: React.FC<ImageSlotProps> = ({ image, onImageSelect, onImageReset, title, description }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-sm font-bold uppercase tracking-widest text-white">{title}</h3>
        <p className="text-[10px] uppercase font-mono tracking-widest text-white/40">{description}</p>
      </div>
      <input type="file" ref={inputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
      <div 
        onClick={() => inputRef.current?.click()}
        className="aspect-square relative group bg-black/40 border-2 border-dashed border-white/10 rounded-3xl flex items-center justify-center cursor-pointer overflow-hidden hover:border-vampire-red transition-all"
      >
        {image ? (
          <>
            <img src={image.previewUrl} className="w-full h-full object-cover" alt={title} />
            <button 
              onClick={(e) => { e.stopPropagation(); onImageReset(); }} 
              className="absolute top-3 right-3 p-2 bg-red-800/80 text-white rounded-full hover:bg-red-700 transition-all shadow-lg opacity-0 group-hover:opacity-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </>
        ) : (
          <div className="text-center opacity-30 group-hover:opacity-60 transition-opacity">
            <span className="text-5xl">🧬</span>
            <p className="text-xs font-bold uppercase mt-2">Carregar Amostra</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Chimera: React.FC = () => {
  const [headImage, setHeadImage] = useState<{ file: File, previewUrl: string, base64: string, mimeType: string } | null>(null);
  const [bodyImage, setBodyImage] = useState<{ file: File, previewUrl: string, base64: string, mimeType: string } | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<{ file: File, previewUrl: string, base64: string, mimeType: string } | null>(null);
  
  const [nudeMode, setNudeMode] = useState(false);
  const [adoptStyle1, setAdoptStyle1] = useState(false);
  const [adoptStyle2, setAdoptStyle2] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [resultPrompt, setResultPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [backgroundMode, setBackgroundMode] = useState<'image1' | 'image2' | 'custom' | 'upload'>('image2');
  const [customBackground, setCustomBackground] = useState('');
  const [isRandomizingBg, setIsRandomizingBg] = useState(false);

  const [generationTips, setGenerationTips] = useState<GenerationTips | null>(null);
  const [appliedTips, setAppliedTips] = useState<TipSuggestion[]>([]);
  const [isFetchingTips, setIsFetchingTips] = useState(false);

  const handleImageSelect = (file: File, type: 'head' | 'body' | 'background') => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      const imageData = { file, previewUrl: URL.createObjectURL(file), base64, mimeType: file.type };
      if (type === 'head') setHeadImage(imageData);
      else if (type === 'body') setBodyImage(imageData);
      else setBackgroundImage(imageData);
    };
    reader.readAsDataURL(file);
  };

  const handleRandomizeBg = async () => {
    setIsRandomizingBg(true);
    try {
        const idea = await getRandomBackgroundIdeas(customBackground);
        setCustomBackground(idea);
    } catch (e) {
        setError("Falha ao gerar ideia de cenário.");
    } finally {
        setIsRandomizingBg(false);
    }
  };

  const handleAdoptStyle1Toggle = () => {
    const newAdoptStyle1 = !adoptStyle1;
    setAdoptStyle1(newAdoptStyle1);
    if (newAdoptStyle1) {
        setAdoptStyle2(false);
    }
  };

  const handleAdoptStyle2Toggle = () => {
    const newAdoptStyle2 = !adoptStyle2;
    setAdoptStyle2(newAdoptStyle2);
    if (newAdoptStyle2) {
        setAdoptStyle1(false);
    }
  };
  
  const handleApplyTip = (tipToApply: TipSuggestion) => {
    setResultPrompt(prevPrompt => {
        let newPrompt = prevPrompt;
        if (tipToApply.action === 'add') {
            if (!newPrompt.includes(tipToApply.value)) {
                newPrompt = newPrompt.trim().endsWith(',') ? `${newPrompt.trim()} ${tipToApply.value}` : `${newPrompt.trim()}, ${tipToApply.value}`;
            }
        } else if (tipToApply.action === 'replace' && tipToApply.target) {
            if (newPrompt.includes(tipToApply.target)) {
                newPrompt = newPrompt.replace(tipToApply.target, tipToApply.value);
            }
        }
        return newPrompt;
    });
    setAppliedTips(prev => [...prev, tipToApply]);
};


  const handleGenerate = async () => {
    if (!headImage || !bodyImage) {
      setError("Ambas as amostras de DNA (cabeça e corpo) são necessárias para a fusão.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResultPrompt('');
    setGenerationTips(null);
    setAppliedTips([]);

    const backgroundConfig: ChimeraBackgroundConfig = {
        mode: backgroundMode,
        customPrompt: customBackground,
        backgroundImage: backgroundImage ? { base64: backgroundImage.base64, mimeType: backgroundImage.mimeType } : undefined,
    };

    const styleSource = adoptStyle1 ? 'image1' : adoptStyle2 ? 'image2' : 'none';

    try {
      const prompt = await generateChimeraPrompt(
        { base64: headImage.base64, mimeType: headImage.mimeType },
        { base64: bodyImage.base64, mimeType: bodyImage.mimeType },
        nudeMode,
        backgroundConfig,
        styleSource
      );
      
      setResultPrompt(prompt);
      
      if (styleSource === 'none') {
          setIsFetchingTips(true);
          try {
              const tips = await getGenerationTips(prompt);
              setGenerationTips(tips);
          } catch (tipError) {
              console.error("Failed to get tips:", tipError);
              setGenerationTips(null);
          } finally {
              setIsFetchingTips(false);
          }
      }
    } catch (e: any) {
      setError(e.message || "A fusão quimérica falhou. O núcleo pode ter encontrado uma anomalia.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="text-center space-y-4">
        <h2 className="text-6xl font-display uppercase tracking-tighter">Laboratório <span className="text-vampire-red">Quimera</span></h2>
        <p className="typewriter-text text-[10px] opacity-40 uppercase tracking-[0.4em]">Bioengenharia de Prompt // Análise Anatômica Detalhada // v1.8</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        {/* Coluna de Inputs */}
        <div className="space-y-8 bg-black/40 p-10 rounded-[3rem] border border-white/5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ImageSlot image={headImage} onImageSelect={(f) => handleImageSelect(f, 'head')} onImageReset={() => setHeadImage(null)} title="Amostra 1" description="Cabeça / Estilo"/>
            <ImageSlot image={bodyImage} onImageSelect={(f) => handleImageSelect(f, 'body')} onImageReset={() => setBodyImage(null)} title="Amostra 2" description="Corpo / Estilo"/>
          </div>
          
          <div className="pt-6 border-t border-white/10 space-y-6">
            <div className="text-center space-y-3">
              <label className="flex items-center justify-center cursor-pointer gap-4 group">
                <input type="checkbox" checked={nudeMode} onChange={() => setNudeMode(!nudeMode)} className="sr-only" />
                <div className="relative"><div className={`block w-14 h-8 rounded-full transition-colors ${nudeMode ? 'bg-vampire-red' : 'bg-black/50 border border-white/10'}`}></div><div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${nudeMode ? 'translate-x-6' : 'translate-x-0'}`}></div></div>
                <span className={`text-sm font-bold uppercase tracking-widest transition-colors ${nudeMode ? 'text-vampire-red' : 'text-white/40'}`}>Ativar Protocolo de Desnudamento</span>
              </label>
              <p className="text-[10px] text-white/30 font-mono max-w-sm mx-auto">Ativa um modo de estudo de nu artístico, focando na forma e anatomia com precisão.</p>
            </div>
            <div className="text-center space-y-3">
                <label className="flex items-center justify-center cursor-pointer gap-4 group">
                    <input type="checkbox" checked={adoptStyle1} onChange={handleAdoptStyle1Toggle} className="sr-only" />
                    <div className="relative"><div className={`block w-14 h-8 rounded-full transition-colors ${adoptStyle1 ? 'bg-blue-600' : 'bg-black/50 border border-white/10'}`}></div><div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${adoptStyle1 ? 'translate-x-6' : 'translate-x-0'}`}></div></div>
                    <span className={`text-sm font-bold uppercase tracking-widest transition-colors ${adoptStyle1 ? 'text-blue-400' : 'text-white/40'}`}>Adotar Estilo da Imagem 1</span>
                </label>
                <p className="text-[10px] text-white/30 font-mono max-w-sm mx-auto">Aplica o estilo/gênero da Imagem 1 no corpo da Imagem 2.</p>
            </div>
            <div className="text-center space-y-3">
                <label className="flex items-center justify-center cursor-pointer gap-4 group">
                    <input type="checkbox" checked={adoptStyle2} onChange={handleAdoptStyle2Toggle} className="sr-only" />
                    <div className="relative"><div className={`block w-14 h-8 rounded-full transition-colors ${adoptStyle2 ? 'bg-teal-600' : 'bg-black/50 border border-white/10'}`}></div><div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${adoptStyle2 ? 'translate-x-6' : 'translate-x-0'}`}></div></div>
                    <span className={`text-sm font-bold uppercase tracking-widest transition-colors ${adoptStyle2 ? 'text-teal-400' : 'text-white/40'}`}>Adotar Estilo da Imagem 2</span>
                </label>
                <p className="text-[10px] text-white/30 font-mono max-w-sm mx-auto">Aplica o estilo/gênero da Imagem 2 na face da Imagem 1.</p>
            </div>
          </div>


          {/* Background Controls */}
          <div className="pt-6 border-t border-white/10 space-y-6">
              <h3 className="text-center text-sm font-bold uppercase tracking-widest text-white">Configuração de Cenário</h3>
              <div className="flex bg-black p-1 border border-white/10 rounded-xl w-full max-w-md mx-auto shadow-md">
                  {(['image1', 'image2', 'custom', 'upload'] as const).map(mode => (
                      <button key={mode} onClick={() => setBackgroundMode(mode)} className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${backgroundMode === mode ? 'bg-vampire-red text-white' : 'text-white/40 hover:bg-white/5'}`}>
                          {mode === 'image1' ? 'Imagem 1' : mode === 'image2' ? 'Imagem 2' : mode === 'custom' ? 'Manual' : 'Upload'}
                      </button>
                  ))}
              </div>

              <div className="animate-in fade-in duration-300">
                  {backgroundMode === 'custom' && (
                      <div className="space-y-4">
                          <div className="flex justify-between items-center px-1">
                            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest">Descreva o Cenário</label>
                            <button onClick={handleRandomizeBg} disabled={isRandomizingBg} className="text-[10px] font-black text-white bg-red-600/10 border border-red-600/30 px-4 py-1 rounded-lg hover:bg-red-600 transition-all disabled:opacity-30">
                                {isRandomizingBg ? '...' : 'Randomize 🎲'}
                            </button>
                          </div>
                          <textarea value={customBackground} onChange={e => setCustomBackground(e.target.value)} placeholder="Ex: uma catedral gótica em ruínas, uma nave espacial cyberpunk..." className="w-full h-24 bg-black/60 border border-white/10 p-4 text-sm text-white/80 outline-none focus:border-vampire-red rounded-2xl resize-y"/>
                      </div>
                  )}
                  {backgroundMode === 'upload' && (
                      <ImageSlot image={backgroundImage} onImageSelect={(f) => handleImageSelect(f, 'background')} onImageReset={() => setBackgroundImage(null)} title="Amostra de Cenário" description="Carregar Imagem de Fundo"/>
                  )}
              </div>
          </div>
          
          <button onClick={handleGenerate} disabled={isLoading || !headImage || !bodyImage} className="w-full py-6 font-black uppercase tracking-[0.5em] text-sm rounded-2xl transition-all mt-6 bg-vampire-red text-white hover:brightness-110 shadow-xl disabled:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed">
            {isLoading ? 'ANALISANDO DNA...' : 'GERAR PROMPT QUIMERA'}
          </button>
        </div>

        {/* Coluna de Output */}
        <div className="space-y-6">
          <div className="relative bg-black/40 p-10 rounded-[3rem] border border-vampire-red/20 flex flex-col shadow-inner min-h-[500px]">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
              <h3 className="text-[10px] font-black uppercase text-vampire-red tracking-widest">Prompt Mestre Gerado (EN)</h3>
              <button onClick={() => navigator.clipboard.writeText(resultPrompt)} className="text-[9px] font-black uppercase text-white/40 hover:text-white">[ Copiar ]</button>
            </div>
            
            <div className="flex-grow relative">
              <textarea value={resultPrompt} readOnly placeholder="A sequência genética do prompt aparecerá aqui após a fusão..." className="w-full h-full bg-transparent text-white/70 leading-relaxed resize-none outline-none font-mono text-base"/>
              {isLoading && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-10 rounded-2xl">
                  <div className="w-12 h-12 border-2 border-vampire-red/20 border-t-vampire-red rounded-full animate-spin"></div>
                  <p className="text-xs font-black uppercase tracking-[0.4em] text-vampire-red animate-pulse">Fusionando...</p>
                </div>
              )}
            </div>
            {error && <div className="mt-4 text-center p-3 bg-red-900/30 border border-red-500/50 rounded-lg typewriter-text text-sm">{error}</div>}
          </div>

          {isFetchingTips && (
            <div className="text-center text-xs text-teal-400 animate-pulse font-mono tracking-widest">ANALISANDO ESTRATÉGIA DE REALISMO...</div>
          )}

          {generationTips && (
              <div className="p-8 bg-black/60 border border-teal-500/20 rounded-[2rem] animate-in fade-in space-y-4 shadow-xl">
                  <h4 className="text-[10px] font-black uppercase text-teal-400 tracking-widest border-b border-white/5 pb-3 mb-4">Otimizações de Realismo Sugeridas</h4>
                  <p className="text-xs text-teal-200/50 font-mono mb-2">Gênero Sugerido: <span className="font-bold">{generationTips.genre}</span></p>
                  <div className="flex flex-col gap-3">
                    {generationTips.suggestions.map((tip, index) => {
                        const isApplied = appliedTips.some(appliedTip => appliedTip.label === tip.label);
                        return (
                            <div key={index} className="flex items-center justify-between p-3 bg-teal-950/50 border border-teal-500/20 rounded-lg transition-all">
                                <div className="flex-1">
                                    <span className="font-bold text-white text-xs">{tip.label}</span>
                                    <span className="text-teal-500/60 block text-[10px] mt-1 font-mono">
                                        {tip.action === 'add' ? `+ "${tip.value}"` : `⟲ "${tip.target}" → "${tip.value}"`}
                                    </span>
                                </div>
                                <button 
                                    onClick={() => handleApplyTip(tip)}
                                    disabled={isApplied}
                                    className="px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all bg-teal-500/10 text-teal-300 border border-teal-500/20 hover:bg-teal-500 hover:text-white disabled:bg-teal-500/5 disabled:text-teal-500/40 disabled:cursor-not-allowed disabled:border-transparent"
                                >
                                    {isApplied ? '✓ Aplicado' : 'Aplicar'}
                                </button>
                            </div>
                        );
                    })}
                  </div>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chimera;
