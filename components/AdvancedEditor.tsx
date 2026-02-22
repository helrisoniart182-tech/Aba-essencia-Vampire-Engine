
import React, { useState, useRef, useEffect } from 'react';
// Fix: Ensure editImageWithAI is imported
import { editImageWithAI } from '../services/geminiService';
import { saveToLibrary } from '../services/storageService';
// Fix: Ensure LibraryItem is imported
import { LibraryItem, PromptAnalysis } from '../types';

interface AdvancedEditorProps {
  initialImageUrl?: string;
  analysis?: PromptAnalysis;
  onClose?: () => void;
}

const AdvancedEditor: React.FC<AdvancedEditorProps> = ({ initialImageUrl, analysis, onClose }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(initialImageUrl || null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [tool, setTool] = useState<'none' | 'wand' | 'eraser' | 'clone'>('none');
  const [brushSize, setBrushSize] = useState(50);
  const [isDrawing, setIsDrawing] = useState(false);
  const [sourcePoint, setSourcePoint] = useState<{ x: number, y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const drawAllCanvases = () => {
    if (!imageUrl) return;

    const canvases = [canvasRef.current, maskCanvasRef.current, overlayCanvasRef.current];
    if (canvases.some(c => !c)) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
        const container = canvasRef.current!.parentElement;
        if (!container) return;

        const maxWidth = container.clientWidth;
        const maxHeight = window.innerHeight * 0.7;
        
        let width = img.width;
        let height = img.height;
        
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;

        canvases.forEach(canvas => {
            canvas!.width = width;
            canvas!.height = height;
        });

        canvasRef.current!.getContext('2d')!.drawImage(img, 0, 0, width, height);
        maskCanvasRef.current!.getContext('2d')!.clearRect(0, 0, width, height);
        drawOverlay();
    };
    img.src = imageUrl;
  };

  const drawOverlay = () => {
    const overlayCtx = overlayCanvasRef.current?.getContext('2d');
    if (!overlayCtx || !overlayCanvasRef.current) return;
    overlayCtx.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
    if (tool === 'clone' && sourcePoint) {
        overlayCtx.beginPath();
        overlayCtx.arc(sourcePoint.x, sourcePoint.y, 15, 0, 2 * Math.PI);
        overlayCtx.strokeStyle = 'cyan';
        overlayCtx.lineWidth = 3;
        overlayCtx.stroke();
        overlayCtx.fillStyle = 'rgba(0, 255, 255, 0.2)';
        overlayCtx.fill();
    }
  };

  useEffect(drawAllCanvases, [imageUrl]);
  useEffect(drawOverlay, [sourcePoint, tool]);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = maskCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const handleCanvasMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (tool === 'none') return;
    
    const { x, y } = getCoordinates(e);

    if (tool === 'clone') {
        if (!sourcePoint) {
            setSourcePoint({ x, y });
            return;
        }
    }
    
    setIsDrawing(true);
    const ctx = maskCanvasRef.current?.getContext('2d');
    if (ctx) {
       ctx.beginPath();
       ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || tool === 'none') return;
    if (tool === 'clone' && !sourcePoint) return;

    const ctx = maskCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    let strokeColor = 'rgba(0, 150, 255, 0.6)'; // Wand
    if (tool === 'eraser') strokeColor = 'rgba(255, 50, 50, 0.6)';
    if (tool === 'clone') strokeColor = 'rgba(0, 255, 150, 0.6)';
    
    ctx.strokeStyle = strokeColor;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const handleToolSelect = (selectedTool: 'none' | 'wand' | 'eraser' | 'clone') => {
    const newTool = tool === selectedTool ? 'none' : selectedTool;
    setTool(newTool);
    setSourcePoint(null); // Reset source point on tool change
    if(newTool === 'clone') {
        setAiPrompt("Usando a anatomia, textura da pele e iluminação do ponto de origem, reconstrua realisticamente a área coberta pela máscara. Remova qualquer roupa ou objeto na área mascarada e substitua por carne anatomicamente plausível.");
    } else {
        setAiPrompt("");
    }
  };
  
  const clearMask = () => {
    const maskCanvas = maskCanvasRef.current;
    if(maskCanvas) maskCanvas.getContext('2d')?.clearRect(0,0,maskCanvas.width, maskCanvas.height);
    if (tool === 'clone') setSourcePoint(null);
  }

  const handleAction = async (mode: 'default' | 'remove' | 'replace' | 'enhance' | 'clone', customPrompt?: string) => {
    if (!imageUrl || isProcessing) return;
    setIsProcessing(true);
    try {
      const canvas = canvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!canvas || !maskCanvas) return;

      const base64 = canvas.toDataURL('image/png').split(',')[1];
      const maskBase64 = maskCanvas.toDataURL('image/png').split(',')[1];
      
      let finalPrompt = customPrompt || aiPrompt || "Enhance details";
      if (mode === 'remove') finalPrompt = "Remove selected area";
      if (mode === 'clone' && sourcePoint) {
          finalPrompt = aiPrompt || `Using the skin texture, lighting, and anatomy from the source point, realistically reconstruct the masked area. Remove any clothing.`;
      }
      
      const result = await editImageWithAI(base64, 'image/png', finalPrompt, maskBase64, mode);
      setImageUrl(result);
      setAiPrompt('');
      clearMask();
    } catch (err) {
      alert("Falha na manipulação. A IA pode ter bloqueado o conteúdo ou a imagem é muito complexa.");
    } finally {
      setIsProcessing(false);
      if (tool !== 'clone') setTool('none');
    }
  };

  return (
    <div className="w-full space-y-12 animate-in fade-in pb-20 text-white">
      <div className="flex flex-col md:flex-row items-center justify-between border-b border-white/10 pb-10 gap-8">
        <div>
          <h2 className="text-7xl font-display text-white uppercase tracking-tighter">Crucible <span className="text-vampire-red">Editor Pro</span></h2>
          <p className="text-base typewriter-text uppercase opacity-50 tracking-[0.4em]">Laboratório de Mutação de Pixels // v6.9 Experimental</p>
        </div>
        <div className="flex gap-6">
           <button onClick={() => {
              const dataUrl = canvasRef.current?.toDataURL('image/png');
              if (dataUrl) {
                const link = document.createElement('a');
                link.href = dataUrl;
                link.download = `CRUCIBLE-EXPORT-${Date.now()}.png`;
                link.click();
              }
           }} className="px-12 py-4 bg-white text-black text-base font-black uppercase tracking-[0.4em] hover:brightness-90 transition-all rounded-2xl shadow-2xl">Exportar</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-1 flex flex-col gap-6">
            {[
                { id: 'wand', icon: '🪄', label: 'Inpaint' },
                { id: 'eraser', icon: '🧽', label: 'Erase' },
                { id: 'clone', icon: '🧬', label: 'Anatomia' }
            ].map(t => (
                <button 
                    key={t.id} 
                    onClick={() => handleToolSelect(t.id as any)}
                    className={`aspect-square flex flex-col items-center justify-center border-2 transition-all rounded-3xl ${tool === t.id ? 'bg-vampire-red border-vampire-red text-white shadow-[0_0_30px_#990f02]' : 'bg-black/40 border-white/5 text-white opacity-40 hover:opacity-100 hover:border-white/20'}`}
                >
                    <span className="text-4xl">{t.icon}</span>
                    <span className="text-xs uppercase font-black mt-3 tracking-widest">{t.label}</span>
                </button>
            ))}
            {tool !== 'none' && (
              <div className="mt-10 flex flex-col items-center gap-6 bg-black/40 p-6 rounded-[2rem] border border-white/5">
                <span className="text-xs font-black opacity-40 uppercase tracking-widest">Pincel</span>
                <input 
                  type="range" 
                  min="5" 
                  max="250" 
                  value={brushSize} 
                  onChange={(e)=>setBrushSize(Number(e.target.value))} 
                  className="h-44 [writing-mode:bt-lr] accent-vampire-red cursor-pointer" 
                />
                <button onClick={clearMask} className="text-xs font-black text-red-500 uppercase hover:text-white transition-colors">Limpar</button>
              </div>
            )}
        </div>

        <div className="lg:col-span-7 flex flex-col gap-10">
           <div className="border-2 border-white/5 bg-black/40 min-h-[700px] flex items-center justify-center relative shadow-2xl overflow-hidden rounded-[3rem] backdrop-blur-3xl">
              {!imageUrl ? (
                <div className="text-center space-y-10">
                  <p className="text-2xl opacity-30 uppercase tracking-[0.4em]">Laboratório Vazio</p>
                  <button onClick={() => fileInputRef.current?.click()} className="px-12 py-5 border-2 border-white text-white text-lg font-black uppercase hover:bg-white hover:text-black transition-all rounded-2xl">Carregar Imagem</button>
                </div>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center p-10">
                   <canvas ref={canvasRef} className="max-w-full max-h-[75vh] object-contain shadow-2xl rounded-2xl" />
                   <canvas 
                    ref={maskCanvasRef} 
                    className="absolute max-w-full max-h-[75vh] object-contain z-10 opacity-50 pointer-events-none rounded-2xl"
                   />
                   <canvas
                    ref={overlayCanvasRef}
                    onMouseDown={handleCanvasMouseDown}
                    onMouseMove={draw} 
                    onMouseUp={stopDrawing} 
                    onMouseLeave={stopDrawing}
                    onTouchStart={handleCanvasMouseDown}
                    onTouchMove={draw} 
                    onTouchEnd={stopDrawing}
                    className="absolute max-w-full max-h-[75vh] object-contain z-20 touch-none cursor-crosshair rounded-2xl"
                   />
                </div>
              )}

              {isProcessing && (
                <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center gap-8 z-30 backdrop-blur-xl">
                  <div className="w-20 h-20 border-4 border-vampire-red/20 border-t-vampire-red rounded-full animate-spin shadow-[0_0_30px_#990f02]"></div>
                  <span className="text-xl text-vampire-red font-black uppercase tracking-[0.5em] animate-pulse">Reescrevendo a Realidade...</span>
                </div>
              )}
           </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
            <div className="grunge-border p-12 bg-black/90 space-y-12 shadow-2xl rounded-[3rem]">
                <div className="flex items-center gap-4 pb-6 border-b border-white/10">
                   <div className="w-4 h-4 rounded-full bg-vampire-red shadow-[0_0_15px_#990f02]"></div>
                   <h3 className="text-lg font-black text-white uppercase tracking-[0.3em]">Comando Alquímico</h3>
                </div>
                
                <div className="space-y-8">
                  <textarea 
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={
                        tool === 'wand' ? "Manifestar na seleção azul..." :
                        tool === 'eraser' ? "Remover da seleção vermelha..." :
                        tool === 'clone' ? (!sourcePoint ? "Clique na imagem para definir a área de origem da anatomia..." : "Pinte sobre a área a ser reconstruída...") :
                        "Alteração global na imagem..."
                    }
                    className="w-full h-48 p-8 bg-black border border-white/10 text-xl text-white outline-none focus:border-vampire-red resize-none typewriter-text rounded-2xl leading-relaxed"
                  />
                  
                  <div className="flex flex-col gap-6">
                    <button 
                      onClick={() => handleAction(tool === 'wand' ? 'replace' : tool === 'eraser' ? 'remove' : tool === 'clone' ? 'clone' : 'default')} 
                      disabled={isProcessing || !imageUrl} 
                      className="w-full py-8 bg-vampire-red text-white font-black uppercase tracking-[0.4em] text-lg hover:brightness-110 disabled:opacity-20 transition-all shadow-2xl rounded-2xl"
                    >
                      {
                        tool === 'wand' ? 'SUBSTITUIR ÁREA' : 
                        tool === 'eraser' ? 'EXECUTAR EXCLUSÃO' : 
                        tool === 'clone' ? 'RECONSTRUIR ANATOMIA' :
                        'APLICAR MUTAÇÃO'
                      }
                    </button>
                    
                    <button 
                      onClick={() => handleAction('enhance', "Highly detailed aesthetic masterpiece, sharp focus, vibrant cinematic lighting, raw photo quality")}
                      className="w-full py-5 border-2 border-white/10 text-white font-black uppercase tracking-[0.2em] text-sm hover:bg-white hover:text-black transition-all rounded-2xl"
                    >
                      REFINAMENTO ESTÉTICO
                    </button>
                  </div>
                </div>
            </div>
            <button onClick={() => window.confirm("Descartar progresso?") && (setImageUrl(initialImageUrl || null), setSourcePoint(null))} className="w-full py-5 border-2 border-red-500/10 text-red-500/40 text-sm font-black uppercase hover:bg-red-500/10 transition-all rounded-2xl">Reiniciar Projeto</button>
        </div>
      </div>
      <input type="file" ref={fileInputRef} onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => setImageUrl(reader.result as string);
          reader.readAsDataURL(file);
        }
      }} accept="image/*" className="hidden" />
    </div>
  );
};

export default AdvancedEditor;
