
import React, { useState, useRef, useEffect } from 'react';
// Fix: Ensure editImageWithAI is imported
import { editImageWithAI } from '../services/geminiService';

interface ImageEditorProps {
  imageUrl: string;
  onSave: (newImageUrl: string) => void;
  onClose: () => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ imageUrl, onSave, onClose }) => {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [blur, setBlur] = useState(0);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const applyFilters = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) blur(${blur}px)`;
      ctx.drawImage(img, 0, 0);
    };
    img.src = imageUrl;
  };

  useEffect(() => {
    applyFilters();
  }, [imageUrl, brightness, contrast, saturate, blur]);

  const handleAiEdit = async () => {
    if (!aiPrompt.trim() || isProcessing) return;
    setIsProcessing(true);
    try {
      // Pega a imagem atual do canvas (com filtros aplicados) para enviar para a IA
      const currentBase64 = canvasRef.current?.toDataURL('image/png').split(',')[1];
      if (currentBase64) {
        const edited = await editImageWithAI(currentBase64, 'image/png', aiPrompt);
        onSave(edited);
        // Resetar prompts
        setAiPrompt('');
      }
    } catch (err) {
      console.error(err);
      alert("As sombras recusaram a alteração.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinalSave = () => {
    const finalImage = canvasRef.current?.toDataURL('image/png');
    if (finalImage) {
      onSave(finalImage);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-300">
      <div className="w-full max-w-6xl h-full max-h-[90vh] grid grid-cols-1 lg:grid-cols-12 gap-8 bg-horror-obsidian rounded-[3rem] border border-horror-purple/30 overflow-hidden shadow-[0_0_100px_rgba(124,58,237,0.2)]">
        
        {/* Lado Esquerdo: Canvas View */}
        <div className="lg:col-span-8 bg-black/40 flex items-center justify-center p-6 relative group">
          <canvas 
            ref={canvasRef} 
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl transition-all duration-500"
          />
          {isProcessing && (
            <div className="absolute inset-0 bg-horror-black/60 flex flex-col items-center justify-center gap-4 z-10 backdrop-blur-md">
              <div className="w-16 h-16 border-4 border-horror-purple/20 border-t-horror-purple rounded-full animate-spin"></div>
              <p className="text-xs font-black uppercase tracking-[0.4em] text-horror-purple animate-pulse">Transmutando Matéria...</p>
            </div>
          )}
        </div>

        {/* Lado Direito: Controles (Bancada) */}
        <div className="lg:col-span-4 p-8 border-l border-horror-purple/10 flex flex-col gap-10 overflow-y-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-white tracking-tighter uppercase neon-text-purple">Bancada de Edição</h2>
            <button onClick={onClose} className="p-2 text-slate-500 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* AI Refinement */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_8px_#ec4899]"></div>
              <h3 className="text-[10px] font-black text-pink-500 uppercase tracking-widest">Invocação de Mudança (IA)</h3>
            </div>
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ex: 'Adicionar olhos brilhantes roxos', 'mudar o fundo para uma catedral gótica'..."
              className="w-full h-24 p-4 rounded-xl bg-black/60 border border-horror-purple/10 text-xs text-slate-300 focus:border-pink-500/50 outline-none transition-all resize-none"
            />
            <button 
              onClick={handleAiEdit}
              disabled={isProcessing || !aiPrompt.trim()}
              className="w-full py-3 bg-pink-900/20 border border-pink-500/30 text-pink-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-pink-500 hover:text-white transition-all disabled:opacity-30"
            >
              Aplicar Mudança IA
            </button>
          </section>

          {/* Manual Adjustments */}
          <section className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-horror-purple shadow-[0_0_8px_#7c3aed]"></div>
              <h3 className="text-[10px] font-black text-horror-purple uppercase tracking-widest">Tinturas de Imagem (Filtros)</h3>
            </div>
            
            <div className="space-y-6">
              {[
                { label: 'Brilho', val: brightness, set: setBrightness, min: 0, max: 200 },
                { label: 'Contraste', val: contrast, set: setContrast, min: 0, max: 200 },
                { label: 'Saturação', val: saturate, set: setSaturate, min: 0, max: 200 },
                { label: 'Desfoque', val: blur, set: setBlur, min: 0, max: 20 }
              ].map((filter) => (
                <div key={filter.label} className="space-y-2">
                  <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    <span>{filter.label}</span>
                    <span className="text-horror-purple">{filter.val}</span>
                  </div>
                  <input 
                    type="range" 
                    min={filter.min} 
                    max={filter.max} 
                    value={filter.val} 
                    onChange={(e) => filter.set(Number(e.target.value))}
                    className="w-full accent-horror-purple bg-horror-obsidian h-1 rounded-full appearance-none cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="mt-auto pt-6 border-t border-horror-purple/10 grid grid-cols-2 gap-4">
             <button onClick={onClose} className="py-3 border border-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-white/5 transition-all">Descartar</button>
             <button onClick={handleFinalSave} className="py-3 bg-horror-purple text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-horror-darkPurple transition-all">Salvar Alterações</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
