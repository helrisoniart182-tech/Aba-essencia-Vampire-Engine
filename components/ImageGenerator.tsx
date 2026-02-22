
import React, { useState, useRef, useEffect } from 'react';
// Fix: Ensure generateImageFromPrompt is imported
import { generateImageFromPrompt, generateSynthesisPrompt } from '../services/geminiService';
import PersonSelector from './PersonSelector';
import StyleSelector from './StyleSelector';
import GenreSelector from './GenreSelector';
import EngineSelector from './EngineSelector';
import ArtistSelector from './ArtistSelector';
import { PromptAnalysis } from '../types';

const IMAGE_SIZES: ("1K" | "2K" | "4K")[] = ["1K", "2K", "4K"];
const CAMERA_SHOTS = ["Plano Médio (Medium Shot)", "Close-up", "Close-up Extremo", "Plano Aberto (Wide Shot)", "Plano Inteiro (Full Shot)", "Vista Aérea", "Nível dos Olhos"];
const CAMERA_ANGLES = ["Nível dos Olhos", "Ângulo Baixo", "Ângulo Alto", "Vista de Pássaro", "Ângulo Holandês", "Vista de Minhoca (Worm's Eye)"];

interface ImageGeneratorProps {
  onBackToScanner?: () => void;
  initialAnalysis?: PromptAnalysis;
}

// Fix: Changed export to a named export to resolve the "no default export" error.
export const ImageGenerator: React.FC<ImageGeneratorProps> = ({ onBackToScanner, initialAnalysis }) => {
  const [ptPrompt, setPtPrompt] = useState(initialAnalysis?.mainPromptPT || '');
  const [enPrompt, setEnPrompt] = useState(initialAnalysis?.mainPrompt || '');
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [customStyles, setCustomStyles] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedEngines, setSelectedEngines] = useState<string[]>([]);
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [cameraShot, setCameraShot] = useState('Plano Médio (Medium Shot)');
  const [cameraAngle, setCameraAngle] = useState('Nível dos Olhos');
  const [selectedSize, setSelectedSize] = useState<"1K" | "2K" | "4K">("1K");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);
  const [refImage, setRefImage] = useState<{base64: string, preview: string, mimeType: string} | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setRefImage({ base64: (reader.result as string).split(',')[1], preview: reader.result as string, mimeType: file.type });
      reader.readAsDataURL(file);
    }
  };

  const handleSyncMaster = async () => {
    setIsTranslating(true);
    try {
      const allStyles = [...selectedStyles, ...customStyles, ...selectedGenres, ...selectedEngines, ...selectedArtists];
      const cameraSettings = `Enquadramento: ${cameraShot}, Ângulo de Câmera: ${cameraAngle}`;
      const combined = `${ptPrompt}${selectedPerson ? ` Sujeito: ${selectedPerson}.` : ''} Estética: ${allStyles.join(', ')}. ${cameraSettings}.`;
      
      // Fix: Updated generateSynthesisPrompt call signature (image, context, topP)
      // Corrected the 3rd argument from a string array to a number (topP)
      const response = await generateSynthesisPrompt(refImage ? { base64: refImage.base64, mimeType: refImage.mimeType } : undefined, combined, 0.95);
      setEnPrompt(response.mainPrompt);
    } catch (e) {} finally { setIsTranslating(false); }
  };

  const handleGenerate = async () => {
    if (!enPrompt && !ptPrompt) return;
    setIsGenerating(true);
    try {
      const imgs = await generateImageFromPrompt(enPrompt || ptPrompt, selectedSize, refImage?.base64, refImage?.mimeType);
      setResults(imgs);
      setSelectedResultIndex(0);
    } catch (e) {} finally { setIsGenerating(false); }
  };

  const copyToClipboard = (val: string) => {
    navigator.clipboard.writeText(val);
  };

  return (
    <div className="space-y-12 animate-in fade-in max-w-screen-2xl mx-auto pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3 space-y-6">
            <div className="grunge-border p-8 bg-vampire-black/80 space-y-8 rounded-[2.5rem]">
                <h3 className="text-[10px] font-mono text-vampire-red uppercase font-black tracking-[0.3em] border-b border-white/5 pb-4">Óptica Biomecânica</h3>
                
                <div onClick={() => !isGenerating && fileInputRef.current?.click()} className="aspect-square bg-vampire-black border border-white/5 flex items-center justify-center cursor-pointer overflow-hidden relative group rounded-[2rem] shadow-inner">
                    {refImage ? (
                        <img src={refImage.preview} className="w-full h-full object-cover" alt="Ref" />
                    ) : (
                        <div className="text-center opacity-20 group-hover:opacity-60 transition-all group-hover:text-vampire-red">
                            <svg className="w-16 h-16 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                            </svg>
                            <span className="text-[9px] uppercase font-black tracking-widest">Matriz de Referência</span>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[10px] font-black uppercase text-white tracking-widest border border-white/20 px-4 py-2 rounded-xl">Alterar Amostra</span>
                    </div>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[9px] font-mono uppercase font-black opacity-40 tracking-widest text-vampire-red">Enquadramento</label>
                    <select value={cameraShot} onChange={(e) => setCameraShot(e.target.value)} className="w-full bg-vampire-black border border-white/10 text-[10px] p-4 text-vampire-paper outline-none focus:border-vampire-red rounded-xl appearance-none cursor-pointer">
                      {CAMERA_SHOTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[9px] font-mono uppercase font-black opacity-40 tracking-widest text-vampire-red">Ângulo Visual</label>
                    <select value={cameraAngle} onChange={(e) => setCameraAngle(e.target.value)} className="w-full bg-vampire-black border border-white/10 text-[10px] p-4 text-vampire-paper outline-none focus:border-vampire-red rounded-xl appearance-none cursor-pointer">
                      {CAMERA_ANGLES.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="text-[9px] font-mono uppercase font-black opacity-40 tracking-widest text-center block">Densidade de Matriz</label>
                    <div className="grid grid-cols-3 gap-2">
                      {IMAGE_SIZES.map(s => (
                        <button key={s} onClick={() => setSelectedSize(s)} className={`py-3 text-[9px] font-black border rounded-xl transition-all ${selectedSize === s ? 'bg-vampire-red border-vampire-red text-white shadow-[0_0_15px_rgba(153,15,2,0.4)]' : 'bg-black border-white/5 text-white/30 hover:opacity-100 hover:border-white/10'}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                </div>
            </div>

            <div className="space-y-2">
               <PersonSelector selectedPerson={selectedPerson} onSelectPerson={setSelectedPerson} />
               <StyleSelector selectedStyles={selectedStyles} onToggleStyle={(s)=>setSelectedStyles(prev=>prev.includes(s)?prev.filter(x=>x!==s):[...prev, s])} customStyles={customStyles} onAddCustomStyle={(s) => setCustomStyles(prev => [...prev, s])} onRemoveCustomStyle={(s) => setCustomStyles(prev => prev.filter(x => x !== s))} />
               <GenreSelector selectedGenres={selectedGenres} onToggleGenre={(g)=>setSelectedGenres(prev=>prev.includes(g)?prev.filter(x=>x!==g):[...prev, g])} />
               <EngineSelector selectedEngines={selectedEngines} onToggleEngine={(e)=>setSelectedEngines(prev=>prev.includes(e)?prev.filter(x=>x!==e):[...prev, e])} />
               <ArtistSelector selectedArtists={selectedArtists} onToggleArtist={(a)=>setSelectedArtists(prev=>prev.includes(a)?prev.filter(x=>x!==a):[...prev, a])} />
            </div>
        </div>

        <div className="lg:col-span-9 space-y-8">
            <div className="grunge-border p-10 bg-vampire-dark/60 space-y-6 rounded-[3rem] shadow-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4 relative">
                        <div className="flex justify-between items-center px-1">
                          <label className="text-[10px] font-mono uppercase opacity-40 font-black tracking-widest">Diretriz de Síntese (PT-BR)</label>
                          <button onClick={handleSyncMaster} disabled={isTranslating} className="text-[9px] font-black uppercase tracking-widest text-cyan-400/60 hover:text-cyan-400 bg-cyan-950/20 px-3 py-1 rounded-lg border border-cyan-500/20 transition-all disabled:opacity-30">
                            {isTranslating ? '...' : 'SINCRONIZAR 🧬'}
                          </button>
                        </div>
                        <textarea value={ptPrompt} onChange={(e) => setPtPrompt(e.target.value)} className="w-full h-40 bg-vampire-dark/50 border border-white/10 text-xl font-medium outline-none focus:border-vampire-red transition-all p-6 rounded-2xl resize-none leading-normal shadow-inner" />
                    </div>
                     <div className="space-y-4 relative">
                        <div className="flex justify-between items-center px-1">
                          <label className="text-[10px] font-mono uppercase opacity-40 font-black tracking-widest text-vampire-red">Prompt Mestre (EN)</label>
                          <button onClick={() => copyToClipboard(enPrompt)} className="text-[9px] font-black uppercase tracking-widest text-white/40 hover:text-white">[ Copiar ]</button>
                        </div>
                        <textarea readOnly value={enPrompt} className="w-full h-40 bg-black/40 p-6 text-base font-mono text-white/60 border border-vampire-red/20 outline-none resize-none rounded-2xl shadow-inner leading-relaxed" />
                    </div>
                </div>
                <button onClick={handleGenerate} disabled={isGenerating} className="w-full py-6 bg-vampire-red text-white font-black uppercase tracking-[0.5em] text-sm rounded-2xl hover:brightness-110 transition-all shadow-xl disabled:opacity-30">
                    {isGenerating ? 'GERANDO...' : 'Gerar Imagem'}
                </button>
            </div>

            <div className="relative bg-black/60 p-10 rounded-[3rem] border-2 border-vampire-red/10 flex items-center justify-center shadow-inner min-h-[500px]">
                {results.length > 0 ? (
                    <img src={results[selectedResultIndex]} className="max-w-full max-h-[70vh] object-contain rounded-2xl shadow-2xl" alt="Resultado" />
                ) : (
                    <div className="text-center opacity-10 space-y-6">
                        <svg className="w-32 h-32 mx-auto" fill="none" stroke="currentColor" strokeWidth="0.5" viewBox="0 0 24 24">
                            <path d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3" />
                        </svg>
                        <p className="text-xl font-display uppercase tracking-[1em]">Câmara de Gênese Vazia</p>
                    </div>
                )}
                {isGenerating && (
                  <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-6 z-10">
                    <div className="w-16 h-16 border-4 border-vampire-red/20 border-t-vampire-red rounded-full animate-spin"></div>
                    <p className="text-xs font-black uppercase tracking-[0.4em] text-vampire-red animate-pulse">Sintetizando Matéria...</p>
                  </div>
                )}
                 {results.length > 0 && (
                    <div className="absolute top-6 right-6">
                        <a href={results[selectedResultIndex]} download={`vampire_genesis_${Date.now()}.png`} className="p-4 bg-black/60 backdrop-blur-xl rounded-full text-white hover:bg-vampire-red transition-all border border-white/10 shadow-lg">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        </a>
                    </div>
                 )}
            </div>
        </div>
      </div>
    </div>
  );
};
