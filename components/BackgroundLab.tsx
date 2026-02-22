
import React, { useState, useRef, useEffect } from 'react';
import { generateExpansionPrompt, expandBackgroundAI, analyzeImageForMasterPrompt, preparePaddedImage } from '../services/geminiService';
import { saveProject, getAllProjects, deleteProject } from '../services/storageService';
import { domainGenres } from '../data/domainGenres';
import { domainStyles } from '../data/domainStyles';
import { CustomStyle, SavedProject } from '../types';
import { Zap, Crown, Sparkles, Copy, Download, RotateCcw, Save, Trash2, X } from 'lucide-react';

const RATIOS = [
  { id: '1:1', label: '1:1', icon: '⬛', value: '1:1' },
  { id: '9:16', label: '9:16', icon: '📱', value: '9:16' },
  { id: '16:9', label: '16:9', icon: '📺', value: '16:9' }
];

interface BackgroundLabProps {
    customStyles: CustomStyle[];
}

const BackgroundLab: React.FC<BackgroundLabProps> = ({ customStyles }) => {
  const [originalImage, setOriginalImage] = useState<{ preview: string; base64: string; mimeType: string; width: number; height: number } | null>(null);
  const [currentImage, setCurrentImage] = useState<{ preview: string; base64: string; mimeType: string } | null>(null);
  const [imageHistory, setImageHistory] = useState<({ preview: string; base64: string; mimeType: string; prompt: string })[]>([]);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ratio, setRatio] = useState<"1:1" | "3:4" | "4:3" | "9:16" | "16:9">('1:1');
  const [qualityMode, setQualityMode] = useState<'flash' | 'sovereign'>('flash');
  
  const [removeBG, setRemoveBG] = useState(false);
  const [removeFigure, setRemoveFigure] = useState(false);
  const [customIdea, setCustomIdea] = useState('');

  const [isAnalysed, setIsAnalysed] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  
  const [showProjects, setShowProjects] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [hasApiKey, setHasApiKey] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProjects();
    checkKey();
  }, []);

  const checkKey = async () => {
    if ((window as any).aistudio) {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasApiKey(selected);
    }
  };

  const handleSelectKey = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const loadProjects = async () => {
    const projects = await getAllProjects();
    setSavedProjects(projects);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          const imageData = { 
            preview: reader.result as string, 
            base64, 
            mimeType: file.type,
            width: img.width,
            height: img.height
          };
          setOriginalImage(imageData);
          setCurrentImage(imageData);
          setProcessedImage(null);
          setError(null);
          setImageHistory([]);
          setIsAnalysed(false);
          setGeneratedPrompt('');
          
          // Auto-detect ratio
          const aspect = img.width / img.height;
          if (aspect > 1.2) setRatio('16:9');
          else if (aspect < 0.8) setRatio('9:16');
          else setRatio('1:1');
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleForge = async () => {
    if (!currentImage) return;
    setProcessedImage(null); // Clear previous result to show new analysis flow
    setIsLoading(true);
    setError(null);
    try {
      const prompt = await generateExpansionPrompt(
        currentImage.base64,
        currentImage.mimeType,
        qualityMode,
        ratio,
        'center', // Default composition
        { removeBG, removeFigure },
        customIdea
      );
      setGeneratedPrompt(prompt);
      setIsAnalysed(true);
    } catch (e: any) {
      setError(e.message || "Falha na forja do prompt.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleManifest = async () => {
    if (!currentImage || !generatedPrompt) return;
    
    if (qualityMode === 'sovereign' && !hasApiKey) {
      if (confirm("O modo Sovereign requer uma chave de API paga (Google Cloud) para manifestação de alta qualidade (2K). Deseja ativar agora?")) {
        await handleSelectKey();
        return;
      }
    }

    setIsLoading(true);
    setError(null);
    try {
      // Sincronização de Padding (Regra 1): Canvas Preto para forçar expansão
      const paddedData = await preparePaddedImage(
        currentImage.base64,
        currentImage.mimeType,
        ratio
      );

      const result = await expandBackgroundAI(
        paddedData.base64,
        paddedData.mimeType,
        generatedPrompt,
        qualityMode,
        ratio
      );
      
      setImageHistory(prev => {
        const newHistory = [...prev, { ...currentImage, prompt: generatedPrompt }];
        return newHistory.slice(-10); // Máximo 10 versões
      });
      setProcessedImage(result);
      setCurrentImage({ preview: result, base64: result.split(',')[1], mimeType: 'image/png' });
      setIsAnalysed(false); // Reset for next iteration
      
      // Reset controls for the next step in the chain
      setRemoveBG(false);
      setRemoveFigure(false);
      setCustomIdea('');

      // Limpar cache de memória (Failsafe de Memória)
      (paddedData as any) = null;
    } catch (e: any) {
      const errorMsg = e.message || "A manifestação falhou.";
      setError(errorMsg);
      if (errorMsg.includes("selecione-a novamente")) {
        setHasApiKey(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProject = async () => {
    if (!originalImage || !currentImage || !generatedPrompt) return;
    const project: SavedProject = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      originalImage: originalImage.preview,
      processedImage: currentImage.preview,
      prompt: generatedPrompt,
      mimeType: 'image/png'
    };
    await saveProject(project);
    await loadProjects();
    alert("Projeto saltado para a câmara de preservação.");
  };

  const handleRestoreProject = (project: SavedProject) => {
    setOriginalImage({ 
      preview: project.originalImage, 
      base64: project.originalImage.split(',')[1], 
      mimeType: project.mimeType,
      width: 0, height: 0 // We don't strictly need these for restoration
    });
    setCurrentImage({ 
      preview: project.processedImage, 
      base64: project.processedImage.split(',')[1], 
      mimeType: project.mimeType 
    });
    setProcessedImage(project.processedImage);
    setGeneratedPrompt(project.prompt);
    setIsAnalysed(true);
    setShowProjects(false);
  };

  const handleUndo = () => {
    if (imageHistory.length === 0) return;
    const previous = imageHistory[imageHistory.length - 1];
    setCurrentImage({ preview: previous.preview, base64: previous.base64, mimeType: previous.mimeType });
    setProcessedImage(previous.preview);
    setGeneratedPrompt(previous.prompt);
    setImageHistory(prev => prev.slice(0, -1));
    setIsAnalysed(true); // Restore analysis state so user can manifest again if they want
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(generatedPrompt);
    alert("DNA Visual copiado!");
  };

  const downloadImage = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `vampire-engine-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20 px-4">
      <div className="text-center space-y-4">
        <h2 className="text-7xl font-display uppercase tracking-tighter">Background Lab: <span className="text-vampire-red">Domain Expansion</span></h2>
        <p className="typewriter-text text-[11px] opacity-40 uppercase tracking-[0.5em] font-mono">Estação Avançada de Reengenharia de Realidade</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Painel de Controle */}
        <div className="lg:col-span-4 space-y-6 bg-black/60 p-6 rounded-[2rem] border border-white/5 shadow-2xl backdrop-blur-xl">
          
          {/* Nível de Soberania */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block">Nível de Soberania</label>
              {qualityMode === 'sovereign' && !hasApiKey && (
                <button 
                  onClick={handleSelectKey}
                  className="text-[8px] font-black uppercase text-vampire-amber underline decoration-vampire-amber/30 hover:text-white transition-all"
                >
                  Ativar Chave Pro
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setQualityMode('flash')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${qualityMode === 'flash' ? 'bg-vampire-emerald/20 border-vampire-emerald text-vampire-emerald shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-black/40 border-white/5 text-white/40'}`}
              >
                <Zap size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Flash</span>
              </button>
              <button 
                onClick={() => setQualityMode('sovereign')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${qualityMode === 'sovereign' ? 'bg-vampire-amber/20 border-vampire-amber text-vampire-amber shadow-[0_0_20px_rgba(245,158,11,0.4)] animate-pulse' : 'bg-black/40 border-white/5 text-white/40'}`}
              >
                <Crown size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Sovereign</span>
              </button>
            </div>
          </div>

          {/* Matriz de Trabalho */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block px-1">Matriz Original</label>
            <div onClick={() => fileInputRef.current?.click()} className="aspect-video relative group bg-black/40 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden hover:border-vampire-red transition-all">
              {currentImage ? (
                <img src={currentImage.preview} className="w-full h-full object-contain" alt="Matriz" />
              ) : (
                <div className="text-center opacity-20"><span className="text-4xl block">🏔️</span><span className="text-[9px] font-bold uppercase">Coletar Amostra</span></div>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          </div>

          {/* Proporção */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block px-1">Proporção de Destino</label>
            <div className="grid grid-cols-3 gap-2">
              {RATIOS.map(r => (
                <button key={r.id} onClick={() => setRatio(r.id as any)} className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-[9px] font-black uppercase transition-all ${ratio === r.id ? 'bg-vampire-red border-vampire-red text-white' : 'bg-black/40 border-white/5 text-white/40'}`}>
                  <span className="text-lg">{r.icon}</span>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ações Rápidas */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block px-1">Ações Rápidas</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setRemoveBG(!removeBG)}
                className={`py-2 px-3 rounded-lg border text-[9px] font-bold uppercase transition-all ${removeBG ? 'bg-vampire-red/20 border-vampire-red text-white' : 'bg-black/20 border-white/5 text-white/40'}`}
              >
                Remover BG
              </button>
              <button 
                onClick={() => setRemoveFigure(!removeFigure)}
                className={`py-2 px-3 rounded-lg border text-[9px] font-bold uppercase transition-all ${removeFigure ? 'bg-vampire-red/20 border-vampire-red text-white' : 'bg-black/20 border-white/5 text-white/40'}`}
              >
                Remover Figura
              </button>
            </div>
          </div>

          {/* Diretriz Alquímica */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block px-1">Diretriz Alquímica (Opcional)</label>
            <textarea 
              value={customIdea}
              onChange={(e) => setCustomIdea(e.target.value)}
              placeholder="Ex: Adicione um castelo gótico ao fundo..."
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-[10px] font-medium text-white/80 outline-none focus:border-vampire-red transition-all h-20 resize-none"
            />
          </div>

          <button 
            onClick={handleForge} 
            disabled={isLoading || !currentImage} 
            className="w-full py-4 bg-vampire-red text-white font-black uppercase tracking-[0.3em] text-xs rounded-xl hover:brightness-110 shadow-xl disabled:opacity-20 transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? 'ANALISANDO...' : 'EXECUTAR MUTAÇÃO'}
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button onClick={handleUndo} disabled={imageHistory.length === 0} className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-white/10 disabled:opacity-20">
              <RotateCcw size={12} /> Regressar
            </button>
            <button onClick={() => setShowProjects(true)} className="flex items-center justify-center gap-2 py-3 bg-vampire-amber/10 border border-vampire-amber/30 rounded-xl text-[9px] font-black uppercase tracking-widest text-vampire-amber hover:bg-vampire-amber/20">
              <Save size={12} /> Projetos
            </button>
          </div>
        </div>

        {/* Área de Visualização */}
        <div className="lg:col-span-8 space-y-6">
          <div className="relative bg-black/60 p-6 rounded-[2.5rem] border border-white/5 flex flex-col items-center justify-center shadow-inner min-h-[650px] overflow-hidden">
            
            {error && (
              <div className="w-full max-w-2xl p-4 bg-vampire-red/20 border border-vampire-red/50 rounded-xl text-vampire-red text-center animate-in fade-in slide-in-from-top-2 z-30">
                <p className="text-[10px] font-black uppercase tracking-widest mb-1">Erro de Manifestação</p>
                <p className="text-xs font-mono">{error}</p>
                <button onClick={() => setError(null)} className="mt-2 text-[9px] underline uppercase font-bold opacity-60 hover:opacity-100">Limpar Registro</button>
              </div>
            )}

            {isAnalysed && !processedImage && !isLoading && (
              <div className="w-full max-w-2xl space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="glass-panel p-6 rounded-2xl border-vampire-red/30 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-vampire-red">DNA Visual Forjado</span>
                    <button onClick={copyPrompt} className="text-white/40 hover:text-white transition-all flex items-center gap-1 text-[9px] font-bold uppercase">
                      <Copy size={12} /> Copiar DNA
                    </button>
                  </div>
                  <p className="text-xs font-mono leading-relaxed text-white/70 italic">"{generatedPrompt}"</p>
                </div>
                
                <button 
                  onClick={handleManifest}
                  className="w-full py-8 bg-gradient-to-r from-vampire-red to-[#660000] text-white font-black uppercase tracking-[0.5em] text-lg rounded-2xl shadow-[0_0_30px_rgba(153,15,2,0.4)] hover:scale-[1.02] transition-all animate-blood-pulse flex items-center justify-center gap-4"
                >
                  <Sparkles size={24} /> MANIFESTAR IMAGEM
                </button>
              </div>
            )}

            {processedImage ? (
              <div className="relative group flex flex-col items-center gap-6">
                <img src={processedImage} className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl" alt="Result" />
                
                <div className="flex items-center gap-4">
                  <button 
                    onClick={handleUndo} 
                    disabled={imageHistory.length === 0}
                    className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-vampire-red hover:border-vampire-red transition-all disabled:opacity-20"
                  >
                    <span>↩️</span> REGRESSAR MATRIZ
                  </button>
                </div>

                <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={downloadImage} className="p-3 bg-black/80 border border-white/10 rounded-full text-white hover:bg-vampire-red transition-all" title="Baixar Obra">
                    <Download size={18} />
                  </button>
                  <button onClick={handleSaveProject} className="p-3 bg-black/80 border border-white/10 rounded-full text-vampire-amber hover:bg-vampire-amber/20 transition-all" title="Saltar Projeto">
                    <Save size={18} />
                  </button>
                </div>
              </div>
            ) : !isAnalysed && (
              <div className="text-center opacity-10 space-y-6">
                <span className="text-9xl block">🔲</span>
                <p className="text-2xl font-display uppercase tracking-[1em]">Domínio Vazio</p>
              </div>
            )}

            {isLoading && (
              <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-6 z-20">
                <div className="w-20 h-20 border-4 border-vampire-red/20 border-t-vampire-red rounded-full animate-spin shadow-[0_0_20px_rgba(153,15,2,0.5)]"></div>
                <div className="text-center space-y-2">
                  <p className="text-xs font-black uppercase tracking-[0.4em] text-vampire-red animate-pulse">
                    {isAnalysed ? 'Manifestando Realidade...' : 'Forjando DNA Visual...'}
                  </p>
                  <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest">Aguarde a Sincronização Neural</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Projetos Salvos */}
      {showProjects && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-5xl bg-vampire-dark border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div>
                <h3 className="text-4xl font-display uppercase tracking-tighter">Câmara de <span className="text-vampire-amber">Preservação</span></h3>
                <p className="text-[10px] font-mono uppercase opacity-40 tracking-widest">Projetos Saltados no Espaço Latente</p>
              </div>
              <button onClick={() => setShowProjects(false)} className="p-3 hover:bg-white/5 rounded-full transition-all">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8">
              {savedProjects.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-4">
                  <Save size={64} />
                  <p className="text-xl font-display uppercase tracking-widest">Nenhum Projeto Preservado</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedProjects.map(project => (
                    <div key={project.id} className="group bg-black/40 border border-white/5 rounded-2xl overflow-hidden hover:border-vampire-amber/50 transition-all flex flex-col">
                      <div className="aspect-square relative overflow-hidden">
                        <img src={project.processedImage} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" alt="Project" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-end p-4 gap-2">
                          <button onClick={() => handleRestoreProject(project)} className="flex-1 py-2 bg-vampire-amber text-black font-black text-[10px] uppercase rounded-lg hover:brightness-110">Restaurar</button>
                          <button onClick={() => {
                            const link = document.createElement('a');
                            link.href = project.processedImage;
                            link.download = `vampire-project-${project.id}.png`;
                            link.click();
                          }} className="p-2 bg-white/10 rounded-lg hover:bg-white/20"><Download size={14} /></button>
                          <button onClick={() => {
                            navigator.clipboard.writeText(project.prompt);
                            alert("DNA Copiado!");
                          }} className="p-2 bg-white/10 rounded-lg hover:bg-white/20"><Copy size={14} /></button>
                        </div>
                      </div>
                      <div className="p-4 space-y-2 flex-1 flex flex-col">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono text-white/40">{new Date(project.timestamp).toLocaleString()}</span>
                          <button onClick={async () => {
                            if (confirm("Deseja incinerar este registro?")) {
                              await deleteProject(project.id);
                              await loadProjects();
                            }
                          }} className="text-white/20 hover:text-vampire-red transition-all">
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <p className="text-[10px] text-white/60 line-clamp-2 italic">"{project.prompt}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BackgroundLab;
