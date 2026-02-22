
import React, { useState } from 'react';
import IdeaSelector from './IdeaSelector';
import ImageSelector from './ImageSelector';
import PromptDisplay from './PromptDisplay';
import PoseSelector from './PoseSelector';
import ScannerTips from './ScannerTips';
import { analyzeCombinedRitual, analyzeImageCLIP, analyzeImageBLIP2 } from '../services/geminiService';
import { PromptAnalysis, ImageState, CustomStyle } from '../types';

interface ScannerTabProps {
  customStyles?: CustomStyle[];
}

const ScannerTab: React.FC<ScannerTabProps> = ({ customStyles = [] }) => {
  const [protocol, setProtocol] = useState<'matrix' | 'single'>('single');
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  
  const [img, setImg] = useState<ImageState>({ file: null, previewUrl: null, base64: null });
  const [pose, setPose] = useState<ImageState>({ file: null, previewUrl: null, base64: null });
  const [bg, setBg] = useState<ImageState>({ file: null, previewUrl: null, base64: null });

  const [manualIdea, setManualIdea] = useState('');
  const [selectedPoseName, setSelectedPoseName] = useState<string | null>(null);
  const [includeImageStyle, setIncludeImageStyle] = useState(true);
  const [selectedAlchemicalStyleId, setSelectedAlchemicalStyleId] = useState('');
  const [styleStrength, setStyleStrength] = useState(100);
  const [isNakedMode, setIsNakedMode] = useState(true); // PADRÃO ATIVO
  const [topP, setTopP] = useState(0.95);

  const handleFile = (file: File, target: 'main' | 'pose' | 'bg') => {
    const reader = new FileReader();
    reader.onload = () => {
      const state = { file, previewUrl: URL.createObjectURL(file), base64: (reader.result as string).split(',')[1] };
      if (target === 'main') setImg(state);
      else if (target === 'pose') setPose(state);
      else setBg(state);
    };
    reader.readAsDataURL(file);
  };

  const runAnalysis = async (mode: 'default' | 'clip' | 'blip2' | 'alquimia', matrixData?: any) => {
    setIsLoading(true);
    try {
      let res: PromptAnalysis;
      
      if (protocol === 'matrix' && matrixData) {
        res = await analyzeCombinedRitual(
          img.base64 || undefined, img.file?.type, matrixData.idea, 
          pose.base64 || undefined, 'image/png', bg.base64 || undefined, 'image/png',
          'identity', matrixData.styles || [], matrixData.realism || false, 
          matrixData.naked || false,
          undefined, 100, false,
          topP
        );
      } else {
        const combinedIdea = `${manualIdea} ${selectedPoseName ? `POSE_REF: ${selectedPoseName}.` : ''}`.trim();
        const alchemicalStyle = customStyles.find(s => s.id === selectedAlchemicalStyleId);

        if (mode === 'clip') {
          res = await analyzeImageCLIP(img.base64!, 'image/png', combinedIdea, isNakedMode, includeImageStyle, topP);
        } else if (mode === 'blip2') {
          res = await analyzeImageBLIP2(img.base64!, 'image/png', isNakedMode, topP);
        } else {
          res = await analyzeCombinedRitual(
            img.base64 || undefined, img.file?.type, combinedIdea, 
            pose.base64 || undefined, 'image/png', bg.base64 || undefined, 'image/png',
            'identity', [], false, 
            isNakedMode,
            mode === 'alquimia' ? alchemicalStyle?.description : undefined, 
            styleStrength, 
            includeImageStyle,
            topP
          );
        }
      }
      setAnalysis(res);
    } catch (e: any) { 
      const msg = e.message?.includes('429') 
        ? "QUOTA_EXCEDIDA: O oráculo está exausto. Aguarde 60 segundos." 
        : "SINC_ERR: Falha na extração de dados neurais.";
      alert(msg); 
    } finally { 
      setIsLoading(false); 
    }
  };

  if (analysis) {
    return (
      <PromptDisplay 
        analysis={analysis} 
        baseImage={img.base64 || pose.base64 || bg.base64 || undefined} 
        onBack={() => setAnalysis(null)} 
        onReEdit={() => setAnalysis(null)}
        isMatrixLocked={isLocked}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in max-w-7xl mx-auto p-6 text-white">
      <div className="text-center space-y-4">
        <h2 className="text-7xl font-display uppercase tracking-tighter">Protocolo <span className="text-red-600">Scanner</span></h2>
        <div className="flex bg-black/60 p-1 border border-white/5 rounded-2xl w-fit mx-auto shadow-2xl">
          <button onClick={() => setProtocol('matrix')} className={`px-8 py-2 text-[10px] font-black uppercase rounded-xl transition-all ${protocol === 'matrix' ? 'bg-red-600 text-white' : 'opacity-20 hover:opacity-40'}`}>Matriz</button>
          <button onClick={() => setProtocol('single')} className={`px-8 py-2 text-[10px] font-black uppercase rounded-xl transition-all ${protocol === 'single' ? 'bg-red-600 text-white' : 'opacity-20 hover:opacity-40'}`}>Single</button>
        </div>
      </div>

      {protocol === 'matrix' ? (
        <IdeaSelector 
          onIdeaGenerated={(idea, styles, realism, naked) => runAnalysis('default', { idea, styles, realism, naked })}
          onImageSelected={(f) => handleFile(f, 'main')}
          onPoseSelected={(f) => handleFile(f, 'pose')}
          onBackgroundSelected={(f) => handleFile(f, 'bg')}
          previewUrl={img.previewUrl}
          posePreviewUrl={pose.previewUrl}
          backgroundPreviewUrl={bg.previewUrl}
          onResetImage={() => setImg({ file: null, previewUrl: null, base64: null })}
          onResetPose={() => setPose({ file: null, previewUrl: null, base64: null })}
          onResetBackground={() => setBg({ file: null, previewUrl: null, base64: null })}
          isLoading={isLoading}
        />
      ) : (
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <span className="text-[10px] font-black opacity-30 uppercase tracking-[0.3em] block text-center">Amostra_Visual_Primária</span>
            <div className="relative overflow-hidden rounded-[3rem] bg-black/60 border border-white/5 aspect-square shadow-2xl">
              {isLoading && (
                <div className="absolute inset-0 z-40 pointer-events-none">
                  <div className="w-full h-1 bg-red-600 shadow-[0_0_15px_#ff0000] absolute animate-scanner-line"></div>
                </div>
              )}
              {!img.previewUrl ? (
                <ImageSelector onImageSelected={(f) => handleFile(f, 'main')} isLoading={isLoading} />
              ) : (
                <div className="relative group w-full h-full">
                  <img src={img.previewUrl} className="w-full h-full object-cover rounded-[3rem]" alt="Sample"/>
                  <button onClick={() => setImg({ file: null, previewUrl: null, base64: null })} className="absolute top-6 right-6 p-4 bg-black/80 rounded-2xl text-red-600 font-bold uppercase text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">X</button>
                </div>
              )}
            </div>

            {/* Neural Hallucination Slider in Scanner */}
            <div className="glass-panel p-6 rounded-3xl space-y-4 bg-black/40 border border-white/5">
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-black uppercase opacity-40 tracking-widest">Alucinação Neural</span>
                <span className="text-[10px] font-mono text-red-600">{topP.toFixed(2)}</span>
              </div>
              <input 
                type="range" 
                min="0" max="1" step="0.01" 
                value={topP} 
                onChange={(e) => setTopP(parseFloat(e.target.value))} 
                className="w-full h-1 accent-red-600 bg-white/5 rounded-full appearance-none cursor-pointer" 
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
                  <h3 className="text-[10px] font-black opacity-40 uppercase tracking-widest">DNA_Estético & Alquimia</h3>
                  <div className="flex items-center gap-2">
                      <input type="checkbox" id="style-opt" checked={includeImageStyle} onChange={() => setIncludeImageStyle(!includeImageStyle)} className="accent-red-600" />
                      <label htmlFor="style-opt" className="text-[9px] font-black uppercase text-red-600 cursor-pointer">Herdar Amostra</label>
                  </div>
                </div>
                <div className="space-y-3">
                  <select value={selectedAlchemicalStyleId} onChange={e => setSelectedAlchemicalStyleId(e.target.value)} className="w-full bg-black border border-white/10 p-4 text-[11px] text-white rounded-xl font-mono outline-none focus:border-red-600/50 appearance-none">
                      <option value="">Slot_Alquímico_Vazio</option>
                      {customStyles.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  
                  {selectedAlchemicalStyleId && (
                    <div className="space-y-2 px-1">
                      <div className="flex justify-between text-[8px] font-black uppercase opacity-40">
                        <span>Intensidade Alquímica</span>
                        <span className="text-red-600">{styleStrength}%</span>
                      </div>
                      <input type="range" min="0" max="100" value={styleStrength} onChange={e => setStyleStrength(parseInt(e.target.value))} className="w-full h-1 accent-red-600 bg-white/5 rounded-full appearance-none cursor-pointer" />
                    </div>
                  )}
                </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black opacity-40 uppercase tracking-widest">Diretriz do Usuário (Prioridade)</label>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="naked-opt" checked={isNakedMode} onChange={() => setIsNakedMode(!isNakedMode)} className="accent-red-600 cursor-pointer w-4 h-4" />
                  <label htmlFor="naked-opt" className="text-[9px] font-black uppercase opacity-60 cursor-pointer hover:text-red-600">Naked Mode</label>
                </div>
              </div>
              
              <textarea 
                value={manualIdea} 
                onChange={(e)=>setManualIdea(e.target.value)} 
                className="w-full h-24 bg-black/40 border border-white/5 p-6 text-[13px] text-white outline-none focus:border-red-600/30 rounded-2xl resize-none font-mono" 
                placeholder="Ex: Mudar cabelo para azul, remover roupas, detalhes anatômicos..." 
              />
              
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => runAnalysis('blip2')} disabled={isLoading || !img.base64} className="btn-grunge !py-5 !text-[10px]">Mapa_Fast</button>
                <button onClick={() => runAnalysis('clip')} disabled={isLoading || !img.base64} className="btn-grunge !py-5 !text-[10px]">Stable</button>
                <button onClick={() => runAnalysis('default')} disabled={isLoading || !img.base64} className="btn-grunge !py-5 !text-[10px]">Sinc_Total</button>
                <button onClick={() => runAnalysis('alquimia')} disabled={isLoading || !img.base64 || !selectedAlchemicalStyleId} className="btn-grunge primary !py-5 !text-[10px]">Sinc_Alquimia</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {(img.previewUrl || protocol === 'matrix') && (
        <ScannerTips onInject={(t) => setManualIdea(prev => prev ? prev + ", " + t : t)} />
      )}

      {isLoading && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-6">
           <div className="w-20 h-20 border-4 border-red-600/20 border-t-red-600 rounded-full animate-spin shadow-[0_0_30px_#ff0000]"></div>
           <p className="text-2xl font-display text-red-600 animate-pulse tracking-[0.5em] uppercase">Sincronizando DNA...</p>
        </div>
      )}
    </div>
  );
};

export default ScannerTab;
