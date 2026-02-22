
import React, { useState, useCallback, useEffect, useRef } from 'react';
import Header from './components/Header';
import ImageSelector from './components/ImageSelector';
import { PromptDisplay } from './components/PromptDisplay';
import Library from './components/Library';
import { ImageGenerator } from './components/ImageGenerator';
import Examples from './components/Examples';
import IdeaSelector from './components/IdeaSelector';
import PoseSelector from './components/PoseSelector';
import ScannerTips from './components/ScannerTips';
import AdvancedEditor from './components/AdvancedEditor';
import Cooked from './components/Cooked';
import Chatbot from './components/Chatbot';
import ConceptsHub from './components/ConceptsHub';
import Fusion from './components/Fusion';
import Alquimia from './components/Alquimia';
import Chimera from './components/Chimera';
import BackgroundLab from './components/BackgroundLab';
import HeadSwap from './components/HeadSwap';
import { ImageState, PromptAnalysis, CustomStyle, LibraryItem } from './types';
import { analyzeCombinedRitual, analyzeImageCLIP, analyzeImageBLIP2 } from './services/geminiService';
import { saveToLibrary, setAppSetting, getAppSetting, getAllCustomStyles, getAllLibraryItems, deleteLibraryItem } from './services/storageService';

const PREDEFINED_STYLES: CustomStyle[] = [
    { id: 'pre-cinematic', name: 'Cinemático', description: 'cinematic lighting, high contrast, film grain, anamorphic lens flare, moody color grading', timestamp: 0 },
    { id: 'pre-digital-art', name: 'Arte Digital', description: 'digital painting, concept art, high detail, sharp focus, by artstation', timestamp: 0 },
    { id: 'pre-comic', name: 'Quadrinhos', description: 'comic book art style, inked lines, halftone dots, dynamic panel layout, vibrant colors', timestamp: 0 },
    { id: 'pre-gothic', name: 'Terror Gótico', description: 'gothic horror style, dark and moody, chiaroscuro lighting, victorian architecture, eerie atmosphere', timestamp: 0 },
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'analyzer' | 'library' | 'generator' | 'examples' | 'editor' | 'cooked' | 'concepts' | 'fusion' | 'alquimia' | 'chimera' | 'backgroundLab' | 'headswap'>('cooked');
  const [protocol, setProtocol] = useState<'matrix' | 'single'>('matrix');
  
  const [image, setImage] = useState<ImageState>({ file: null, previewUrl: null, base64: null });
  const [poseImage, setPoseImage] = useState<ImageState>({ file: null, previewUrl: null, base64: null });
  const [backgroundImage, setBackgroundImage] = useState<ImageState>({ file: null, previewUrl: null, base64: null });
  
  const [manualIdea, setManualIdea] = useState('');
  const [selectedPoseName, setSelectedPoseName] = useState<string | null>(null);
  
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [focus, setFocus] = useState<'full' | 'subject' | 'background' | 'pure_anatomy' | 'identity'>('identity');
  const [isMatrixLocked, setIsMatrixLocked] = useState(false);
  const [activeLibraryId, setActiveLibraryId] = useState<string | undefined>(undefined);

  const [customBg, setCustomBg] = useState<string | null>(null);
  const [bgOpacity, setBgOpacity] = useState(0.7);
  const [isWarping, setIsWarping] = useState(false);

  const [customStyles, setCustomStyles] = useState<CustomStyle[]>([]);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [isNakedMode, setIsNakedMode] = useState(true); // PADRÃO ATIVO
  const [includeImageStyle, setIncludeImageStyle] = useState(true);
  const [selectedAlchemicalStyleId, setSelectedAlchemicalStyleId] = useState<string>('');
  const [styleStrength, setStyleStrength] = useState(100);
  const [topP, setTopP] = useState(0.95);

  const [tooltip, setTooltip] = useState<{ text: string, x: number, y: number } | null>(null);

  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('[data-tooltip]');
      if (target) {
        const text = target.getAttribute('data-tooltip') || '';
        setTooltip({ text, x: e.clientX + 15, y: e.clientY + 15 });
      }
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (tooltip) {
        setTooltip(prev => prev ? { ...prev, x: e.clientX + 15, y: e.clientY + 15 } : null);
      }
    };
    const handleMouseOut = () => setTooltip(null);

    window.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseOut);
    return () => {
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseOut);
    };
  }, [tooltip]);

  const refreshCustomStyles = async () => {
    const styles = await getAllCustomStyles();
    setCustomStyles(styles);
  };

  const refreshLibrary = async () => {
    const items = await getAllLibraryItems();
    setLibraryItems(items);
  };

  useEffect(() => {
    const loadPersistentSettings = async () => {
      try {
        const savedBg = await getAppSetting('customAppBackground');
        const savedOpacity = await getAppSetting('appBgOpacity');
        if (savedBg) setCustomBg(savedBg);
        if (savedOpacity !== undefined) setBgOpacity(savedOpacity);
        await refreshCustomStyles();
        await refreshLibrary();
      } catch (err) {
        console.error("Falha na recuperação das configurações:", err);
      }
    };
    loadPersistentSettings();
  }, []);

  const updateWallpaper = async (dataUrl: string | null) => {
    setIsWarping(true);
    try {
      await setAppSetting('customAppBackground', dataUrl);
      setCustomBg(dataUrl);
      setTimeout(() => setIsWarping(false), 800);
    } catch (err) {
      alert("Memória insuficiente para fixar esta matriz.");
      setIsWarping(false);
    }
  };

  const updateBgOpacity = async (val: number) => {
    setBgOpacity(val);
    await setAppSetting('appBgOpacity', val);
  };

  useEffect(() => {
    if (customBg) {
      document.body.classList.add('has-custom-bg');
    } else {
      document.body.classList.remove('has-custom-bg');
    }
  }, [customBg]);

  const handleBackgroundUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => updateWallpaper(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleResetBackground = () => updateWallpaper(null);

  const reset = () => {
    setImage({ file: null, previewUrl: null, base64: null });
    setPoseImage({ file: null, previewUrl: null, base64: null });
    setBackgroundImage({ file: null, previewUrl: null, base64: null });
    setManualIdea('');
    setSelectedPoseName(null);
    setAnalysis(null);
    setErrorMsg(null);
    setIsMatrixLocked(false);
    setIsNakedMode(true); // RESET PARA PADRÃO ATIVO
    setIncludeImageStyle(true);
    setSelectedAlchemicalStyleId('');
    setStyleStrength(100);
    setTopP(0.95);
    setActiveLibraryId(undefined);
  };
  
  const handleUnlockMatrix = () => {
    if (isMatrixLocked) {
        const password = prompt("AUTORIZAÇÃO BIO-MÉTRICA REQUERIDA:");
        if (password === "cyber") {
            setIsMatrixLocked(false);
            alert("ACESSO CONCEDIDO. SINCRONIZAÇÃO NEURAL ATIVA.");
        } else if (password !== null) {
            alert("ACESSO NEGADO. DNA NÃO RECONHECIDO.");
        }
    }
  };

  const handleFile = (file: File, type: 'main' | 'pose' | 'bg' = 'main') => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = (reader.result as string).split(',')[1];
      const state = { file, previewUrl: URL.createObjectURL(file), base64: b64 };
      if (type === 'main') setImage(state);
      else if (type === 'pose') setPoseImage(state);
      else if (type === 'bg') setBackgroundImage(state);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (useAlchemicalStyle: boolean = false, matrixCustomIdea?: string, matrixCustomStyles?: string[], matrixForceRealism?: boolean, matrixIsNaked?: boolean, mode: 'default' | 'clip' | 'blip2' = 'default') => {
    const activeImage = protocol === 'matrix' ? (image.base64 || poseImage.base64 || backgroundImage.base64) : image.base64;
    if (!activeImage) return;
    
    setIsLoading(true);
    setErrorMsg(null);

    let idea = protocol === 'matrix' ? matrixCustomIdea || '' : manualIdea;
    let currentAlchemicalStyleDescription: string | undefined = undefined;
    let currentAlchemicalStyleStrength: number | undefined = undefined;

    if (protocol === 'single' && useAlchemicalStyle && selectedAlchemicalStyleId) {
        const allStyles = [...PREDEFINED_STYLES, ...customStyles];
        const style = allStyles.find(s => s.id === selectedAlchemicalStyleId);
        if (style) {
            currentAlchemicalStyleDescription = style.description;
            currentAlchemicalStyleStrength = styleStrength;
        }
    }

    const combinedIdea = `${idea} ${selectedPoseName ? `POSE_REF: ${selectedPoseName}.` : ''}`.trim();

    try {
      let res: PromptAnalysis;
      const nakedFlag = protocol === 'matrix' ? matrixIsNaked : isNakedMode;

      if (mode === 'clip') {
        res = await analyzeImageCLIP(image.base64!, image.file?.type || 'image/png', combinedIdea, nakedFlag || false, includeImageStyle, topP);
      } else if (mode === 'blip2') {
        res = await analyzeImageBLIP2(image.base64!, image.file?.type || 'image/png', nakedFlag || false, topP);
      } else {
        res = await analyzeCombinedRitual(
          image.base64 || undefined,
          image.file?.type,
          combinedIdea,
          poseImage.base64 || undefined,
          undefined, 
          backgroundImage.base64 || undefined,
          undefined,
          focus,
          protocol === 'matrix' ? matrixCustomStyles : [],
          protocol === 'matrix' ? matrixForceRealism : false,
          nakedFlag,
          currentAlchemicalStyleDescription,
          currentAlchemicalStyleStrength,
          protocol === 'single' ? includeImageStyle : false,
          topP
        );
      }

      setAnalysis(res);
      const newId = crypto.randomUUID();
      setActiveLibraryId(newId);
      await saveToLibrary({
        id: newId,
        timestamp: Date.now(),
        imageData: image.base64 || poseImage.base64 || backgroundImage.base64 || '',
        mimeType: 'image/png',
        analysis: res
      });
      await refreshLibrary();
    } catch (e: any) {
      setErrorMsg("SINC_ERR: Falha na extração de dados neurais. " + (e.message || ""));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLibraryItem = async (id: string) => {
    await deleteLibraryItem(id);
    await refreshLibrary();
  };

  const handleRestoreFromLibrary = (item: LibraryItem) => {
    setImage({ file: null, previewUrl: `data:${item.mimeType};base64,${item.imageData}`, base64: item.imageData });
    setAnalysis(item.analysis);
    setActiveLibraryId(item.id);
    setCurrentView('analyzer');
  };

  const allStyles = [...PREDEFINED_STYLES, ...customStyles];

  const handleInjectTip = (tip: string) => {
    setManualIdea(prev => prev.trim() ? `${prev.trim()}, ${tip}` : tip);
  };

  return (
    <div className={`min-h-screen text-white bg-vampire-black font-sans relative transition-all duration-700 ${isWarping ? 'blur-xl scale-110' : ''}`}>
      <Header 
        currentView={currentView} 
        onViewChange={(v) => {
            console.log("MUDANÇA DE VISTA:", v);
            setCurrentView(v);
        }} 
        onBackgroundUpload={handleBackgroundUpload}
        onResetBackground={handleResetBackground}
        hasCustomBg={!!customBg}
        bgOpacity={bgOpacity}
        onOpacityChange={updateBgOpacity}
      />
      
      {customBg && (
        <div 
          className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000"
          style={{ 
            backgroundImage: `url(${customBg})`, 
            backgroundSize: 'cover', 
            backgroundPosition: 'center',
            opacity: bgOpacity 
          }}
        />
      )}

      {tooltip && (
        <div 
          className="v_tooltip" 
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <span>Informação de Sistema</span>
          {tooltip.text}
        </div>
      )}

      <main className="relative z-10 p-6 sm:p-12 max-w-screen-2xl mx-auto pointer-events-auto">
        {currentView === 'analyzer' && (
          <div className="space-y-12">
            {!analysis ? (
              <div className="max-w-7xl mx-auto space-y-12">
                <div className="text-center space-y-6">
                  <h2 className="text-7xl font-display uppercase tracking-tighter" data-tooltip="Protocolo Scanner: Módulo de engenharia reversa visual para extração de prompts técnicos.">Protocolo <span className="text-vampire-red">Scanner</span></h2>
                  <div className="flex bg-black/60 p-1 border border-white/5 rounded-2xl w-fit mx-auto shadow-2xl">
                    <button 
                      onClick={() => setProtocol('matrix')} 
                      data-tooltip="Modo Matriz: Mescle rostos, poses e cenários para uma nova gênese híbrida."
                      className={`px-8 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${protocol === 'matrix' ? 'bg-vampire-red text-white' : 'text-white/20 hover:text-white/40'}`}
                    >Matriz</button>
                    <button 
                      onClick={() => setProtocol('single')} 
                      data-tooltip="Modo Single: Análise cirúrgica e alteração total de uma única amostra de imagem."
                      className={`px-8 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${protocol === 'single' ? 'bg-vampire-red text-white' : 'text-white/20 hover:text-white/40'}`}
                    >Single</button>
                  </div>
                  <p className="typewriter-text text-[11px] opacity-40 uppercase tracking-[0.5em]">{protocol === 'matrix' ? 'Fusão de Múltiplas Amostras de DNA' : 'Extração Biométrica de Amostra Única'}</p>
                </div>

                {protocol === 'matrix' ? (
                  <IdeaSelector 
                    onIdeaGenerated={(idea, styles, realism, naked) => handleAnalyze(false, idea, styles, realism, naked)}
                    onImageSelected={(f) => handleFile(f, 'main')}
                    onPoseSelected={(f) => handleFile(f, 'pose')}
                    onBackgroundSelected={(f) => handleFile(f, 'bg')}
                    previewUrl={image.previewUrl}
                    posePreviewUrl={poseImage.previewUrl}
                    backgroundPreviewUrl={backgroundImage.previewUrl}
                    onResetImage={() => setImage({ file: null, previewUrl: null, base64: null })}
                    onResetPose={() => setPoseImage({ file: null, previewUrl: null, base64: null })}
                    onResetBackground={() => setBackgroundImage({ file: null, previewUrl: null, base64: null })}
                    isLoading={isLoading}
                  />
                ) : (
                  <div className="max-w-5xl mx-auto space-y-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <div className="space-y-4">
                        <span className="text-[10px] font-black opacity-30 uppercase tracking-[0.3em] block px-1 text-center">Referência_Visual_Entrada</span>
                        <div 
                          className="relative overflow-hidden rounded-[3rem] bg-black/60 border border-white/5 shadow-2xl aspect-square"
                          data-tooltip="Carregue aqui a amostra visual que servirá de base para a reconstrução do prompt."
                        >
                            {isLoading && (
                              <div className="absolute inset-0 z-40 pointer-events-none">
                                <div className="w-full h-1 bg-vampire-red shadow-[0_0_15px_#990f02] absolute animate-scanner-line opacity-100"></div>
                                <div className="absolute inset-0 bg-red-900/5 animate-pulse"></div>
                              </div>
                            )}
                            {!image.previewUrl ? (
                              <ImageSelector onImageSelected={(f) => handleFile(f, 'main')} isLoading={isLoading} />
                            ) : (
                              <div className="relative group w-full h-full">
                                <img src={image.previewUrl} className="w-full h-full object-cover rounded-[3rem] border border-white/10 shadow-2xl" alt=""/>
                                <button 
                                  onClick={() => setImage({ file: null, previewUrl: null, base64: null })} 
                                  data-tooltip="Expurgar Amostra: Remove a imagem atual e reinicia o Scanner."
                                  className="absolute top-6 right-6 p-4 bg-black/80 backdrop-blur-md rounded-2xl text-vampire-red hover:text-white transition-all shadow-xl font-bold uppercase text-[11px] border border-white/5 opacity-0 group-hover:opacity-100"
                                >X</button>
                              </div>
                            )}
                        </div>

                        {/* Neural Hallucination Slider added to Single mode before mapping */}
                        <div className="glass-panel p-6 rounded-3xl space-y-4 bg-black/40 border border-white/5 shadow-inner">
                          <div className="flex justify-between items-center px-1">
                            <span className="text-[10px] font-black uppercase opacity-40 tracking-widest">Alucinação Neural (Pre-Sinc)</span>
                            <span className="text-[10px] font-mono text-vampire-red">{topP.toFixed(2)}</span>
                          </div>
                          <input 
                            type="range" 
                            min="0" max="1" step="0.01" 
                            value={topP} 
                            onChange={(e) => setTopP(parseFloat(e.target.value))} 
                            className="w-full h-1 accent-vampire-red bg-white/5 rounded-full appearance-none cursor-pointer" 
                          />
                          <div className="flex justify-between text-[8px] font-mono opacity-40 uppercase px-1">
                            <span>Fidelidade</span>
                            <span>Caos Criativo</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6 flex flex-col justify-center glass-panel p-10 rounded-[3.5rem] border border-white/5 shadow-2xl">
                        <PoseSelector selectedPose={selectedPoseName} onSelectPose={setSelectedPoseName} />
                        
                        <div className="space-y-4 bg-black/40 p-6 rounded-2xl border border-white/5">
                            <div className="flex justify-between items-center px-1">
                              <h3 className="text-[10px] font-black opacity-40 uppercase tracking-widest block">Injeção_DNA_Estético</h3>
                              <div className="flex items-center gap-2" data-tooltip="Estilo da Imagem: Obriga a IA a analisar e descrever detalhadamente o estilo artístico da amostra.">
                                  <input type="checkbox" id="style-opt" checked={includeImageStyle} onChange={() => setIncludeImageStyle(!includeImageStyle)} className="accent-vampire-red h-3 w-3" />
                                  <label htmlFor="style-opt" className="text-[9px] font-black uppercase opacity-60 cursor-pointer text-vampire-red">Estilo da Imagem</label>
                              </div>
                            </div>
                            <select value={selectedAlchemicalStyleId} onChange={e => setSelectedAlchemicalStyleId(e.target.value)} data-tooltip="Slot Alquímico: Escolha um estilo salvo na sua Cripta para influenciar a análise." className="w-full bg-vampire-dark border border-white/10 p-4 text-[11px] text-vampire-paper outline-none focus:border-vampire-red rounded-xl appearance-none cursor-pointer font-mono">
                                <option value="">Slot_Alquímico_Vazio</option>
                                {allStyles.map(style => <option key={style.id} value={style.id}>{style.name}</option>)}
                            </select>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="flex justify-between items-center px-1">
                            <label className="text-[10px] font-black opacity-40 uppercase tracking-widest">Diretriz do Usuário (Prioridade Máxima)</label>
                            <div className="flex items-center gap-2" data-tooltip="Protocolo Naked: Ativa o detalhamento cirúrgico de órgãos genitais e pele nua (vulva, vagina, mamilos, etc).">
                              <input type="checkbox" id="naked-opt" checked={isNakedMode} onChange={() => setIsNakedMode(!isNakedMode)} className="accent-vampire-red h-3 w-3" />
                              <label htmlFor="naked-opt" className="text-[9px] font-black uppercase opacity-40 cursor-pointer">Naked</label>
                            </div>
                          </div>
                          <textarea 
                            value={manualIdea} 
                            onChange={(e)=>setManualIdea(e.target.value)} 
                            data-tooltip="Diretriz do Usuário: Escreva aqui o que você deseja alterar, remover ou adicionar. A IA é obrigada a inserir estas diretrizes fielmente no Prompt Mestre, mesmo que não existam na imagem original."
                            className="w-full h-32 bg-black/40 border border-white/5 p-6 text-[13px] text-white outline-none focus:border-vampire-red/30 rounded-2xl resize-none shadow-inner font-mono leading-relaxed" 
                            placeholder="Ex: Mudar cabelo para azul, remover roupas, adicionar asas, reimaginar corpo inteiro (full body), detalhar órgãos sexuais..." 
                          />
                          
                          <div className="grid grid-cols-2 gap-3">
                            <button 
                              onClick={() => handleAnalyze(false, undefined, undefined, undefined, undefined, 'clip')} 
                              disabled={isLoading || !image.base64} 
                              data-tooltip="Stable: Gera uma sequência de tags técnicas otimizadas para motores de geração de imagem externos."
                              className="btn-grunge !py-5 !text-[10px]"
                            >
                                Stable
                            </button>
                            <button 
                              onClick={() => handleAnalyze(false, undefined, undefined, undefined, undefined, 'blip2')} 
                              disabled={isLoading || !image.base64} 
                              data-tooltip="Mapa_Fast: Identificação visual rápida de objetos e ações na cena."
                              className="btn-grunge !py-5 !text-[10px]"
                            >
                                Mapa_Fast
                            </button>
                            <button 
                              onClick={() => handleAnalyze(false)} 
                              disabled={isLoading || !image.base64} 
                              data-tooltip="Sinc_Total: Reengenharia reversa completa usando o motor Gemini Pro para criar o Prompt Mestre definitivo."
                              className="btn-grunge !py-5 !text-[10px]"
                            >
                                Sinc_Total
                            </button>
                            <button 
                              onClick={() => handleAnalyze(true)} 
                              disabled={isLoading || !image.base64 || !selectedAlchemicalStyleId} 
                              data-tooltip="Sinc_Alquimia: Mescla a análise profunda da imagem com as propriedades genéticas do estilo alquímico selecionado."
                              className="btn-grunge primary !py-5 !text-[10px]"
                            >
                              Sinc_Alquimia
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {image.previewUrl && (
                      <ScannerTips onInject={handleInjectTip} />
                    )}
                  </div>
                )}
              </div>
            ) : (
              <PromptDisplay 
                analysis={analysis} 
                baseImage={image.base64 || poseImage.base64 || backgroundImage.base64 || undefined} 
                onBack={reset} 
                onReEdit={() => {
                  setAnalysis(null);
                  setIsMatrixLocked(false);
                }} 
                onSetAsWallpaper={updateWallpaper}
                isMatrixLocked={isMatrixLocked}
                onUnlock={handleUnlockMatrix}
                libraryId={activeLibraryId}
              />
            )}
          </div>
        )}

        {currentView === 'library' && (
          <Library 
            items={libraryItems} 
            onDeleteItem={handleDeleteLibraryItem} 
            onSelectItem={handleRestoreFromLibrary} 
            onRefreshLibrary={refreshLibrary}
            onSetAsWallpaper={updateWallpaper}
          />
        )}

        {currentView === 'generator' && <ImageGenerator initialAnalysis={analysis || undefined} />}
        {currentView === 'examples' && <Examples />}
        {currentView === 'editor' && <AdvancedEditor initialImageUrl={image.previewUrl || undefined} analysis={analysis || undefined} />}
        {currentView === 'cooked' && <Cooked />}
        {currentView === 'concepts' && <ConceptsHub />}
        {currentView === 'fusion' && <Fusion customStyles={customStyles} />}
        {currentView === 'alquimia' && <Alquimia customStyles={customStyles} onStylesUpdate={refreshCustomStyles} />}
        {currentView === 'chimera' && <Chimera />}
        {currentView === 'backgroundLab' && <BackgroundLab customStyles={customStyles} />}
        {currentView === 'headswap' && <HeadSwap />}
      </main>

      <Chatbot />

      {isLoading && (
        <div className="fixed inset-0 z-[200] bg-vampire-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-8 pointer-events-auto">
           <div className="w-24 h-24 border-4 border-vampire-red/20 border-t-vampire-red rounded-full animate-spin shadow-[0_0_50px_rgba(153,15,2,0.5)]"></div>
           <div className="text-center space-y-2">
             <p className="text-2xl font-display text-vampire-red animate-pulse tracking-[0.5em] uppercase">Sincronizando Matriz...</p>
             <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Protocolo de Reengenharia em Progressão</p>
           </div>
        </div>
      )}

      {errorMsg && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[150] bg-red-950 border border-red-500 text-red-200 px-8 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4">
           <p className="text-[10px] font-black uppercase tracking-widest text-red-500 mb-1">Erro de Sincronização</p>
           <p className="text-sm font-mono">{errorMsg}</p>
           <button onClick={() => setErrorMsg(null)} className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs">✕</button>
        </div>
      )}
    </div>
  );
};

export default App;
