
import React, { useState, useRef } from 'react';
import { fusionArtists, ArtistCategory } from '../data/fusionArtists';
// Fix: Ensure performFusion is imported
import { performFusion } from '../services/geminiService';
// Fix: Ensure CustomStyle is imported
import { CustomStyle } from '../types';

const STYLES = ['Hiper-realista Erótico', 'Pintura a Óleo Barroca (Gore)', 'Estilo Hentai Clássico', 'Arte de Horror Biomecânico (Giger)', 'Fotografia de Fetiche (Látex/Couro)', 'Ilustração de Fantasia Sombria', 'Tinta Nanquim (Sumi-e) de Horror', 'Estilo Mangá de Junji Ito', 'Estilo Found-Footage VHS', 'Pintura a Óleo Clássica (Rembrandt)', 'Surrealismo Macabro'];
const GENRES = ['Terror Corporal (Body Horror)', 'Fantasia Sombria Erótica', 'Gore Gótico', 'Cyberpunk Erótico', 'Ficção Científica de Horror', 'Cenário Pós-apocalíptico Macabro', 'Hentai com Tentáculos', 'BDSM Art', 'Horror Cósmico (Lovecraftiano)', 'Suspense Psicológico', 'Slasher Film'];

interface FusionProps {
  customStyles: CustomStyle[];
}

const ImageSlot: React.FC<{ image: any; setImage: (img: any) => void; weight: number; setWeight?: (w: number) => void; title: string; readOnlyWeight?: boolean; }> = 
({ image, setImage, weight, setWeight, title, readOnlyWeight }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            setImage({ file, previewUrl: URL.createObjectURL(file), base64: (reader.result as string).split(',')[1], mimeType: file.type });
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="space-y-4 bg-black/40 p-6 rounded-3xl border border-white/10">
            <h3 className="text-[12px] font-black uppercase tracking-widest text-center text-white/40">{title}</h3>
            <div onClick={() => inputRef.current?.click()} className="aspect-square bg-black/60 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden group hover:border-vampire-red transition-all shadow-inner">
                {image ? <img src={image.previewUrl} className="w-full h-full object-cover" /> : <div className="text-center opacity-20"><span className="text-5xl block mb-2">🖼️</span><span className="text-[11px] uppercase font-bold">Carregar</span></div>}
            </div>
            <input type="file" ref={inputRef} onChange={handleFile} className="hidden" accept="image/*" />
            
            <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                    <span className="opacity-50">Peso:</span>
                    <span className="text-vampire-red font-bold">{weight.toFixed(0)}%</span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={weight}
                    onChange={e => setWeight?.(parseInt(e.target.value))}
                    disabled={readOnlyWeight}
                    className="w-full h-2 bg-black/40 rounded-lg appearance-none cursor-pointer accent-vampire-red disabled:opacity-50"
                />
            </div>
        </div>
    );
};

const StylePanel: React.FC<{ selections: Record<string, string[]>; onToggle: (category: string, value: string) => void, customStyles: CustomStyle[], selectedAlchemicalStyle: string, onSelectAlchemicalStyle: (id: string) => void }> = 
({ selections, onToggle, customStyles, selectedAlchemicalStyle, onSelectAlchemicalStyle }) => {
    return (
        <div className="space-y-4 bg-black/40 p-6 rounded-3xl border border-white/10 max-h-[600px] overflow-y-auto">
             <details open className="space-y-3 py-2">
                <summary className="text-xs font-black uppercase tracking-widest cursor-pointer text-vampire-red hover:text-white">Estilos Alquímicos</summary>
                <div className="flex flex-wrap gap-2 pt-2">
                    {customStyles.map(s => <button key={s.id} onClick={() => onSelectAlchemicalStyle(selectedAlchemicalStyle === s.id ? '' : s.id)} className={`btn-grunge !text-[11px] !px-3 !py-1.5 ${selectedAlchemicalStyle === s.id ? '!bg-vampire-red !border-vampire-red' : ''}`}>{s.name}</button>)}
                </div>
            </details>
            <details open className="space-y-3 py-2 border-t border-white/5">
                <summary className="text-xs font-black uppercase tracking-widest cursor-pointer text-white/60 hover:text-white">Estilos Visuais (+18)</summary>
                <div className="flex flex-wrap gap-2 pt-2">
                    {STYLES.map(s => <button key={s} onClick={() => onToggle('styles', s)} className={`btn-grunge !text-[11px] !px-3 !py-1.5 ${selections.styles.includes(s) ? 'primary' : ''}`}>{s}</button>)}
                </div>
            </details>
            <details open className="space-y-3 py-2 border-t border-white/5">
                <summary className="text-xs font-black uppercase tracking-widest cursor-pointer text-white/60 hover:text-white">Gêneros Temáticos (+18)</summary>
                <div className="flex flex-wrap gap-2 pt-2">
                    {GENRES.map(g => <button key={g} onClick={() => onToggle('genres', g)} className={`btn-grunge !text-[11px] !px-3 !py-1.5 ${selections.genres.includes(g) ? 'primary' : ''}`}>{g}</button>)}
                </div>
            </details>
            <details className="space-y-3 py-2 border-t border-white/5">
                <summary className="text-xs font-black uppercase tracking-widest cursor-pointer text-white/60 hover:text-white">Concept Art by...</summary>
                <div className="space-y-4 pt-2">
                    {fusionArtists.map(cat => (
                        <div key={cat.name}>
                            <h4 className="text-[11px] font-bold text-white/40 tracking-wider mb-2">{cat.name}</h4>
                            <div className="flex flex-wrap gap-2">
                                {cat.artists.map(a => <button key={a} onClick={() => onToggle('artists', a)} className={`btn-grunge !text-[11px] !px-3 !py-1.5 ${selections.artists.includes(a) ? 'primary' : ''}`}>{a}</button>)}
                            </div>
                        </div>
                    ))}
                </div>
            </details>
        </div>
    );
};

const Fusion: React.FC<FusionProps> = ({ customStyles }) => {
    const [image1, setImage1] = useState<any>(null);
    const [image2, setImage2] = useState<any>(null);
    const [weight1, setWeight1] = useState(50);
    const [selections, setSelections] = useState<Record<string, string[]>>({ styles: [], genres: [], artists: [] });
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [ptPrompt, setPtPrompt] = useState('');
    const [selectedAlchemicalStyle, setSelectedAlchemicalStyle] = useState('');

    const handleWeightChange = (w: number) => {
        setWeight1(w);
    };

    const handleToggle = (category: string, value: string) => {
        setSelections(prev => ({
            ...prev,
            [category]: prev[category].includes(value)
                ? prev[category].filter(item => item !== value)
                : [...prev[category], value]
        }));
    };

    const handleFuse = async (mode: 'standard' | 'raw') => {
        if (!image1 || !image2) {
            setError("Ambas as imagens são necessárias para a fusão.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const allStyles = [
                ...selections.styles,
                ...selections.genres,
                ...selections.artists.map(a => `in the style of ${a}`)
            ];
            const alchemicalStyle = customStyles.find(s => s.id === selectedAlchemicalStyle);

            const fusionPrompt = await performFusion(
                { base64: image1.base64, mimeType: image1.mimeType },
                { base64: image2.base64, mimeType: image2.mimeType },
                weight1,
                allStyles,
                ptPrompt,
                mode,
                alchemicalStyle?.description
            );
            setResult(fusionPrompt);
        } catch (e) {
            console.error(e);
            setError("A fusão falhou. Ocorreu um erro no núcleo de processamento. A IA pode ter se recusado a processar o conteúdo, apesar das diretrizes.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
            <div className="text-center space-y-4">
                <h2 className="text-6xl font-display uppercase tracking-tighter">Laboratório de <span className="text-vampire-red">Fusão</span></h2>
                <p className="typewriter-text text-[12px] opacity-40 uppercase tracking-[0.4em]">Protocolo de Alquimia de Prompt // NSFW & GORE // v2.1</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 items-start">
                <ImageSlot image={image1} setImage={setImage1} weight={weight1} setWeight={handleWeightChange} title="Imagem 1 (Sujeito & Forma)" />
                <ImageSlot image={image2} setImage={setImage2} weight={100 - weight1} title="Imagem 2 (Cenário & Atmosfera)" readOnlyWeight />
                <StylePanel selections={selections} onToggle={handleToggle} customStyles={customStyles} selectedAlchemicalStyle={selectedAlchemicalStyle} onSelectAlchemicalStyle={setSelectedAlchemicalStyle} />
            </div>

            <div className="space-y-4">
                <label className="text-[12px] font-black uppercase opacity-30 tracking-widest block px-1">
                    Diretriz de Fusão Opcional (PT-BR)
                </label>
                <textarea
                    value={ptPrompt}
                    onChange={(e) => setPtPrompt(e.target.value)}
                    placeholder="Use esta janela para guiar a IA com uma intenção específica em português. Ex: 'Quero uma cena de horror corporal com foco na transformation', 'Crie um anjo biomecânico em um trono de ossos'..."
                    className="w-full h-32 bg-black/40 border border-white/10 p-6 text-base text-white/70 outline-none focus:border-vampire-red/40 rounded-2xl resize-y leading-relaxed transition-all shadow-inner"
                />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <button
                    onClick={() => handleFuse('standard')}
                    disabled={isLoading || !image1 || !image2}
                    className="flex-1 px-10 py-6 bg-vampire-red text-white text-lg font-black uppercase tracking-[0.4em] rounded-2xl hover:brightness-110 transition-all shadow-2xl shadow-vampire-red/20 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    {isLoading ? "FUSIONANDO..." : "Fusão Padrão"}
                </button>
                <button
                    onClick={() => handleFuse('raw')}
                    disabled={isLoading || !image1 || !image2}
                    className="flex-1 px-10 py-6 bg-black border-2 border-vampire-red text-vampire-red text-lg font-black uppercase tracking-[0.4em] rounded-2xl hover:bg-vampire-red hover:text-white transition-all shadow-2xl shadow-vampire-red/20 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    {isLoading ? "FUSIONANDO..." : "Fusão Bruta"}
                </button>
            </div>
            
            {error && <div className="text-center p-4 bg-red-900/30 border border-red-500/50 rounded-lg typewriter-text">{error}</div>}

            {result && (
                <div className="space-y-8 pt-8 border-t border-white/10 animate-in fade-in">
                    <h3 className="text-4xl font-display text-center uppercase tracking-tighter">Prompt Mestre da <span className="text-vampire-red">Fusão</span> (EN)</h3>
                    <div className="space-y-4 max-w-4xl mx-auto">
                        <textarea
                            readOnly
                            value={result}
                            className="w-full h-96 bg-black/40 border border-white/10 p-8 text-base font-mono text-white/80 outline-none rounded-2xl resize-y leading-relaxed shadow-inner"
                        />
                         <button onClick={() => navigator.clipboard.writeText(result)} className="w-full py-4 bg-white/10 border border-white/20 text-white font-bold uppercase tracking-widest text-sm rounded-xl hover:bg-white hover:text-black transition-all">
                            Copiar Prompt
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Fusion;
