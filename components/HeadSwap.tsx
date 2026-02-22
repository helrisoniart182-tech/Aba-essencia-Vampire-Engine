
import React, { useState, useRef } from 'react';
// Fix: Ensure performHeadSwapAI is imported
import { performHeadSwapAI } from '../services/geminiService';

const ImageUpload: React.FC<{ title: string; image: { preview: string } | null; onImageSelect: (file: File) => void; icon: React.ReactNode }> = ({ title, image, onImageSelect, icon }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      onImageSelect(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-4 w-full">
      <h3 className="text-[10px] font-mono font-black uppercase tracking-[0.3em] text-center text-white/40">{title}</h3>
      <div 
        onClick={() => inputRef.current?.click()}
        className="aspect-square bg-black/60 border-2 border-dashed border-white/10 rounded-[3rem] flex items-center justify-center cursor-pointer overflow-hidden group hover:border-vampire-red transition-all shadow-inner relative"
      >
        <input type="file" ref={inputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
        {image ? (
          <img src={image.preview} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="text-center opacity-20 group-hover:opacity-100 transition-all group-hover:text-vampire-red">
            {icon}
            <p className="text-[10px] font-black uppercase mt-4 tracking-[0.4em]">Injetar DNA</p>
          </div>
        )}
        <div className="absolute inset-0 bg-vampire-red/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"></div>
      </div>
    </div>
  );
};


const HeadSwap: React.FC = () => {
  const [baseImage, setBaseImage] = useState<{ file: File; preview: string; base64: string } | null>(null);
  const [sourceImage, setSourceImage] = useState<{ file: File; preview: string; base64: string } | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [mode, setMode] = useState<'face' | 'head'>('face');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (file: File, type: 'base' | 'source') => {
    const reader = new FileReader();
    reader.onload = () => {
      const data = {
        file,
        preview: URL.createObjectURL(file),
        base64: (reader.result as string).split(',')[1],
      };
      if (type === 'base') setBaseImage(data);
      else setSourceImage(data);
    };
    reader.readAsDataURL(file);
  };

  const handleSwap = async () => {
    if (!baseImage || !sourceImage) {
      setError("Ambas as amostras (Hospedeiro e Inóculo) são necessárias.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResultImage(null);
    try {
      const result = await performHeadSwapAI(baseImage.base64, sourceImage.base64, mode, 'high');
      setResultImage(result);
    } catch (e: any) {
      setError(e.message || "A transfusão falhou no núcleo. Tente amostras mais nítidas.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-16 animate-in fade-in duration-700 pb-20">
      <div className="text-center space-y-6">
        <h2 className="text-8xl font-display uppercase tracking-tighter">Bio <span className="text-vampire-red">Transfusão</span></h2>
        <p className="typewriter-text text-[11px] opacity-40 uppercase tracking-[0.5em] font-mono">Protocolo de Recombinação de Identidade // v6.6.6 Experimental</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4">
            <ImageUpload 
              title="Amostra A: Hospedeiro (Corpo)" 
              image={baseImage} 
              onImageSelect={(f) => handleImageSelect(f, 'base')} 
              icon={
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
                  <path d="M19 14l-7 7m0 0l-7-7m7 7V3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              }
            />
        </div>
        <div className="lg:col-span-4">
            <ImageUpload 
              title="Amostra B: Inóculo (Identidade)" 
              image={sourceImage} 
              onImageSelect={(f) => handleImageSelect(f, 'source')} 
              icon={
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              }
            />
        </div>
        
        <div className="lg:col-span-4 space-y-8 bg-black/60 p-10 rounded-[4rem] border border-white/5 shadow-2xl backdrop-blur-xl">
            <div className="space-y-4">
                <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-center text-vampire-red">Intensidade de Recombinação</h3>
                <div className="flex bg-black p-1.5 border border-white/5 rounded-2xl w-full mx-auto shadow-md">
                    <button onClick={() => setMode('face')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'face' ? 'bg-vampire-red text-white' : 'text-white/30 hover:bg-white/5'}`}>Simbiose Facial</button>
                    <button onClick={() => setMode('head')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'head' ? 'bg-vampire-red text-white' : 'text-white/30 hover:bg-white/5'}`}>Sutura Craniana</button>
                </div>
            </div>
            
            <div className="p-8 bg-vampire-red/5 rounded-[2.5rem] border border-vampire-red/20 space-y-4 shadow-inner">
                <h4 className="text-[10px] font-mono font-black uppercase text-vampire-red tracking-widest flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-vampire-red animate-pulse"></span>
                    LOG DE OPERAÇÃO:
                </h4>
                <div className="space-y-3">
                    <p className="text-[9px] text-white/50 uppercase font-mono tracking-tighter leading-relaxed">
                      {">"} DETECTANDO ROSTOS EM AMBOS OS RECEPTÁCULOS...<br/>
                      {">"} CALCULANDO ÂNGULO DE INCISÃO PIXELAR...<br/>
                      {">"} SINC_STABLE: 98.4%
                    </p>
                </div>
            </div>

            <button 
                onClick={handleSwap} 
                disabled={isLoading || !baseImage || !sourceImage}
                className="w-full py-10 bg-vampire-red text-white font-black uppercase tracking-[0.6em] text-lg rounded-[2.5rem] transition-all hover:brightness-110 active:scale-95 shadow-2xl disabled:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed group relative overflow-hidden"
            >
                <span className="relative z-10">{isLoading ? 'EM TRANSMISSÃO...' : 'EXECUTAR TRANSFUSÃO'}</span>
                {isLoading && <div className="absolute inset-0 bg-white/10 animate-pulse"></div>}
            </button>
        </div>
      </div>

      <div className="pt-20 border-t border-white/5">
        <h3 className="text-5xl font-display text-center uppercase tracking-tighter mb-12">Câmara de <span className="text-vampire-red">Manifestação Biológica</span></h3>
        <div className="relative bg-black/60 p-12 rounded-[5rem] border-2 border-vampire-red/10 flex items-center justify-center shadow-inner min-h-[700px] overflow-hidden backdrop-blur-3xl">
            {resultImage ? (
                <div className="animate-in zoom-in-95 duration-1000 flex flex-col items-center">
                    <img src={resultImage} className="max-w-full max-h-[85vh] object-contain rounded-[3rem] shadow-[0_0_120px_rgba(153,15,2,0.3)]" alt="Resultado" />
                    <div className="absolute top-10 right-10 flex gap-4">
                      <a href={resultImage} download={`vampire_transfusion_${Date.now()}.png`} className="p-5 bg-black/80 backdrop-blur-2xl rounded-[2.5rem] text-white hover:bg-vampire-red transition-all border border-white/10 shadow-2xl group" title="Baixar Amostra">
                          <svg className="h-6 w-6 transition-transform group-hover:scale-125" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      </a>
                    </div>
                </div>
            ) : (
                <div className="text-center opacity-10 space-y-10 group">
                    <svg className="w-48 h-48 mx-auto transition-all duration-1000 group-hover:scale-110 group-hover:text-vampire-red" fill="none" stroke="currentColor" strokeWidth="0.5" viewBox="0 0 24 24">
                        <path d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                    </svg>
                    <p className="text-3xl font-display font-black uppercase tracking-[1em] group-hover:tracking-[1.2em] transition-all">Silo de Identidade Vazio</p>
                </div>
            )}
            
            {isLoading && (
                <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center gap-10 z-10">
                    <div className="w-32 h-32 border-8 border-vampire-red/10 border-t-vampire-red rounded-full animate-spin shadow-[0_0_60px_rgba(153,15,2,0.6)]"></div>
                    <div className="text-center space-y-6">
                        <p className="text-3xl font-black uppercase tracking-[0.6em] text-vampire-red animate-pulse">Reescrevendo Tecidos...</p>
                        <p className="text-[12px] font-mono text-white/30 uppercase tracking-[0.4em]">Protocolo de Troca Cefálica em Progressão</p>
                    </div>
                </div>
            )}

            {error && (
                <div className="absolute bottom-16 left-16 right-16 text-center p-10 bg-red-950/80 border border-red-500/30 rounded-[3rem] shadow-2xl z-20 text-red-200 backdrop-blur-xl">
                    <div className="text-[10px] uppercase font-black tracking-widest mb-3 opacity-50">SINC_ERR_FATAL</div>
                    <p className="font-mono text-sm uppercase mb-4">{error}</p>
                    <button onClick={() => setError(null)} className="text-[9px] font-black uppercase tracking-widest px-6 py-2 bg-red-500/20 border border-red-500/40 rounded-full hover:bg-red-500/40 transition-all">Limpar Registro</button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default HeadSwap;
