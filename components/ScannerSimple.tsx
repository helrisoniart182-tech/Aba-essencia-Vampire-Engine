
import React, { useState } from 'react';
import { analyzeCombinedRitual } from '../services/geminiService';
import { PromptAnalysis, ImageState } from '../types';

export const ScannerSimple: React.FC = () => {
  const [image, setImage] = useState<ImageState>({ file: null, previewUrl: null, base64: null });
  const [idea, setIdea] = useState('');
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: (reader.result as string).split(',')[1]
      });
    };
    reader.readAsDataURL(file);
  };

  const runScanner = async () => {
    if (!image.base64) return;
    setLoading(true);
    try {
      // Chama o Gemini via Service
      const res = await analyzeCombinedRitual(image.base64, idea);
      setAnalysis(res);
    } catch (e) {
      alert("Erro no Scanner Neural.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 text-white bg-black rounded-[3rem] border border-white/5 shadow-2xl">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-display uppercase tracking-tighter">Scanner <span className="text-red-600">Neural</span></h2>
        <p className="text-[10px] opacity-40 uppercase tracking-[0.4em] font-mono">Unidade de Engenharia Reversa</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
            <div 
              onClick={() => document.getElementById('simple-file')?.click()}
              className="aspect-square bg-white/5 border-2 border-dashed border-white/10 rounded-3xl flex items-center justify-center cursor-pointer overflow-hidden hover:border-red-600 transition-all shadow-inner"
            >
                {image.previewUrl ? <img src={image.previewUrl} className="w-full h-full object-cover" /> : <span className="opacity-20 text-[10px] font-black uppercase">Injetar Amostra</span>}
            </div>
            <input type="file" id="simple-file" className="hidden" onChange={handleFile} accept="image/*" />
        </div>

        <div className="space-y-4 flex flex-col justify-center">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest">Diretriz Alquímica</label>
            <textarea 
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Ex: Transformar em óleo sobre tela, mudar para estilo cyberpunk..."
                className="w-full h-32 bg-black/60 border border-white/10 p-4 text-xs rounded-2xl outline-none focus:border-red-600/50 resize-none font-mono"
            />
            <button 
                onClick={runScanner}
                disabled={loading || !image.base64}
                className="w-full py-4 bg-red-600 text-white font-black uppercase tracking-widest text-[11px] rounded-xl hover:bg-red-700 transition-all disabled:opacity-20 shadow-lg"
            >
                {loading ? 'Analisando DNA...' : 'Executar Scanner'}
            </button>
        </div>
      </div>

      {analysis && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 bg-white/5 border border-white/5 p-8 rounded-[2rem] space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <h3 className="text-[10px] font-black uppercase text-red-600 tracking-widest">Prompt Mestre Extraído</h3>
                <button onClick={() => navigator.clipboard.writeText(analysis.mainPrompt)} className="text-[9px] opacity-40 hover:opacity-100 uppercase">[ Copiar ]</button>
            </div>
            <p className="text-xs font-mono text-white/70 leading-relaxed italic">"{analysis.mainPrompt}"</p>
        </div>
      )}
    </div>
  );
};
