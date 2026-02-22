
import React, { useState, useRef } from 'react';
import { createStyleDescription } from '../services/geminiService';
import { saveCustomStyle, deleteCustomStyle, exportCustomStyles, importCustomStyles } from '../services/storageService';
import { CustomStyle } from '../types';

interface AlquimiaProps {
  customStyles: CustomStyle[];
  onStylesUpdate: () => void;
}

const ImageSlot: React.FC<{ image: any; onImageSelect: (file: File) => void; onReset: () => void; title: string; optional?: boolean }> = 
({ image, onImageSelect, onReset, title, optional }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) onImageSelect(file);
    };

    return (
        <div className="space-y-3">
            <h3 className="text-[12px] font-black uppercase tracking-widest text-center text-white/40">{title} {optional && <span className="opacity-60">(Opcional)</span>}</h3>
            <div onClick={() => inputRef.current?.click()} className="aspect-square bg-black/60 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden group hover:border-vampire-red transition-all shadow-inner relative">
                {image ? (
                    <>
                        <img src={image.previewUrl} className="w-full h-full object-cover" />
                        <button onClick={(e) => { e.stopPropagation(); onReset(); }} className="absolute top-2 right-2 p-2 bg-red-800/80 text-white rounded-full hover:bg-red-700 transition-all opacity-0 group-hover:opacity-100">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </>
                ) : <div className="text-center opacity-20"><span className="text-5xl block mb-2">🖼️</span><span className="text-[11px] uppercase font-bold">Carregar</span></div>}
            </div>
            <input type="file" ref={inputRef} onChange={handleFile} className="hidden" accept="image/*" />
        </div>
    );
};

const Alquimia: React.FC<AlquimiaProps> = ({ customStyles, onStylesUpdate }) => {
    const [image1, setImage1] = useState<any>(null);
    const [image2, setImage2] = useState<any>(null);
    const [styleName, setStyleName] = useState('');
    const [styleDescription, setStyleDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const importFileRef = useRef<HTMLInputElement>(null);

    const handleImageSelect = (file: File, slot: 1 | 2) => {
        const reader = new FileReader();
        reader.onload = () => {
            const data = { file, previewUrl: URL.createObjectURL(file), base64: (reader.result as string).split(',')[1], mimeType: file.type };
            if (slot === 1) setImage1(data);
            else setImage2(data);
        };
        reader.readAsDataURL(file);
    };

    const handleForgeStyle = async () => {
        if (!image1) {
            setError("A Imagem 1 (Base) é obrigatória.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const description = await createStyleDescription(
                { base64: image1.base64, mimeType: image1.mimeType },
                image2 ? { base64: image2.base64, mimeType: image2.mimeType } : undefined
            );
            setStyleDescription(description);
        } catch (e) {
            setError("Falha ao forjar o DNA do estilo. A IA pode ter bloqueado o conteúdo.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveStyle = async () => {
        if (!styleName.trim() || !styleDescription.trim()) {
            setError("O nome e a descrição do estilo são obrigatórios para salvar.");
            return;
        }
        if (customStyles.some(s => s.name.toLowerCase() === styleName.trim().toLowerCase())) {
            setError("Já existe um estilo com este nome. Escolha um nome único.");
            return;
        }
        
        const newStyle: CustomStyle = {
            id: styleName.trim().toLowerCase().replace(/\s+/g, '-'),
            name: styleName.trim(),
            description: styleDescription.trim(),
            timestamp: Date.now()
        };

        try {
            await saveCustomStyle(newStyle);
            onStylesUpdate(); // Notifica o App para recarregar os estilos
            setStyleName('');
            setStyleDescription('');
            setImage1(null);
            setImage2(null);
            alert(`Estilo "${newStyle.name}" salvo na Cripta!`);
        } catch (e) {
            setError("Falha ao salvar o estilo no banco de dados local.");
        }
    };

    const handleDeleteStyle = async (id: string) => {
        if (window.confirm("Tem certeza que deseja expurgar este estilo da sua Cripta? Esta ação é irreversível.")) {
            await deleteCustomStyle(id);
            onStylesUpdate();
        }
    };

    const handleExport = async () => {
        try {
            const data = await exportCustomStyles();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `VE_ESTILOS_ALQUIMICOS_${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) { alert("Falha ao exportar estilos."); }
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                await importCustomStyles(event.target?.result as string);
                onStylesUpdate();
                alert("Estilos importados com sucesso!");
            } catch (err: any) { alert(err.message); }
        };
        reader.readAsText(file);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
            <div className="text-center space-y-4">
                <h2 className="text-6xl font-display uppercase tracking-tighter">Alquimia de <span className="text-vampire-red">Estilos</span></h2>
                <p className="typewriter-text text-[12px] opacity-40 uppercase tracking-[0.4em]">Forje e gerencie seu próprio DNA visual</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-10 items-start">
                <div className="space-y-8 bg-black/40 p-8 rounded-3xl border border-white/10">
                    <div className="grid grid-cols-2 gap-6">
                        <ImageSlot image={image1} onImageSelect={f => handleImageSelect(f, 1)} onReset={() => setImage1(null)} title="Imagem 1 (Base)" />
                        <ImageSlot image={image2} onImageSelect={f => handleImageSelect(f, 2)} onReset={() => setImage2(null)} title="Imagem 2 (Fusão)" optional />
                    </div>
                    <button onClick={handleForgeStyle} disabled={isLoading || !image1} className="w-full btn-grunge primary !py-4 !text-sm">
                        {isLoading ? "FORJANDO DNA..." : "Forjar Estilo Alquímico"}
                    </button>
                    {error && <p className="text-center text-red-400 text-xs font-mono">{error}</p>}
                    
                    <div className="space-y-4 pt-4 border-t border-white/5">
                        <input type="text" value={styleName} onChange={e => setStyleName(e.target.value)} placeholder="Dê um nome ao novo estilo..." className="w-full bg-black/60 border border-white/10 p-4 text-lg text-white outline-none focus:border-vampire-red rounded-xl"/>
                        <textarea readOnly value={styleDescription} placeholder="A descrição do DNA do estilo aparecerá aqui..." className="w-full h-32 bg-black/80 border border-white/5 p-4 text-sm font-mono text-white/60 outline-none rounded-xl resize-none"/>
                        <button onClick={handleSaveStyle} disabled={!styleName || !styleDescription} className="w-full btn-grunge !bg-green-600/20 !border-green-500/30 !text-green-300 hover:!bg-green-600 hover:!text-white disabled:!opacity-30 disabled:!cursor-not-allowed !py-3">
                            Salvar Estilo na Cripta
                        </button>
                    </div>
                </div>

                <div className="space-y-6 bg-black/40 p-8 rounded-3xl border border-white/10">
                    <div className="flex justify-between items-center">
                        <h3 className="text-sm font-black uppercase tracking-widest text-white/60">Cripta de Estilos</h3>
                        <div className="flex gap-2">
                           <button onClick={handleExport} className="btn-grunge !text-xs">Exportar</button>
                           <button onClick={() => importFileRef.current?.click()} className="btn-grunge primary !text-xs">Importar</button>
                           <input type="file" ref={importFileRef} onChange={handleImport} className="hidden" accept=".json"/>
                        </div>
                    </div>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                        {customStyles.map(style => (
                            <div key={style.id} className="bg-black/50 p-3 rounded-lg border border-white/5 flex justify-between items-start gap-4">
                                <div className="flex-1">
                                    <p className="font-bold text-sm text-vampire-red">{style.name}</p>
                                    <p className="text-sm text-white/40 font-mono mt-1 line-clamp-2">{style.description}</p>
                                </div>
                                <button onClick={() => handleDeleteStyle(style.id)} className="p-2 text-red-500/50 hover:text-red-500 hover:bg-red-950/50 rounded-full transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3" /></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Alquimia;
