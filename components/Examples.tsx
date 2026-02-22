
import React, { useState, useRef } from 'react';
import { PromptAnalysis } from '../types';

interface ArtistStudy {
  name: string;
  style: string;
  images: string[];
  analysis: Partial<PromptAnalysis>;
  description: string;
}

const INITIAL_ARTISTS: ArtistStudy[] = [
  { 
    name: "Todd McFarlane", 
    style: "Quadrinhos Modernos / Spawn ID", 
    images: [
      "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1614728263952-84ea256f9679?q=80&w=800&auto=format&fit=crop"
    ],
    description: "Mestre da estética 'Gritty' dos anos 90. Revolucionou os quadrinhos com anatomia exagerada, hachuras densas e o icônico 'spaghetti webbing'. Suas capas são famosas pelo uso dinâmico do espaço e sombras profundas que estruturam a cena.",
    analysis: {
      mainPrompt: "Gritty modern comic book art style, extreme chiaroscuro lighting, visceral textures, high contrast ink work, dramatic shadows.",
      styleKeywords: ["Spaghetti Webbing", "Capas Vivas", "Anatomia Extrema", "Sombrio", "Noir Cinematográfico", "Nanquim Detalhado"],
      lighting: "Iluminação de borda dramática, sombras profundas usadas como elementos estruturais, luz estroboscópica de alto contraste.",
      composition: "Ângulos baixos extremos, quadros sobrepostos, distorção de perspectiva dinâmica, capas rasgadas fluindo pelo cenário como formas orgânicas.",
      technicalDetails: "Pesos de linha variados, hachuras cruzadas pesadas, pontilhismo para texturas metálicas, simulação de nanquim digital de alta fidelidade.",
      subjectAnatomy: "Musculatura exagerada, traços faciais angulares e afiados, olhos expressivos e sobredimensionados, poses cinéticas agressivas.",
      colorPalette: ["Preto Obsidiana", "Carmesim Profundo", "Verde Sinistro", "Roxo Meia-Noite", "Branco de Alto Contraste"]
    }
  },
  { 
    name: "H.R. Giger", 
    style: "Arte Biomecânica", 
    images: [
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1561214115-f2f134cc4912?q=80&w=800&auto=format&fit=crop"
    ],
    description: "Pai da estética biomecânica. Sua obra funde carne e máquina em uma harmonia perturbadora, evocando o nascimento, a sexualidade e o horror cósmico através de texturas aerografadas, formas tubulares e atmosferas monocromáticas frias.",
    analysis: {
      mainPrompt: "Biomechanical art style, fusion of flesh and machine, intricate organic tubing, monochromatic airbrushed textures.",
      styleKeywords: ["Xenomórfico", "Biomecânico", "Aerógrafo", "Monocromático", "Horror Surreal", "Maquinaria Sexualizada"],
      lighting: "Luz difusa suave de fontes orgânicas internas, destaques especulares úmidos, sombras cavernosas profundas e texturizadas.",
      composition: "Padrões interligados complexos, geometria orgânica repetitiva, profundidade claustrofóbica, simetria esquelética distorcida.",
      technicalDetails: "Gradientes de aerógrafo suaves, camadas translúcidas, detalhes biológicos intrincados, superfícies de alto brilho e aparência úmida.",
      subjectAnatomy: "Híbridos esqueleto-máquina, membros alongados, texturas nervuradas, integração de colunas vertebrais na arquitetura.",
      colorPalette: ["Cinza Ardósia", "Branco Ósseo", "Preto Óleo", "Prata Suja"]
    }
  },
  { 
    name: "Zdzisław Beksiński", 
    style: "Surrealismo Distópico", 
    images: [
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=800&auto=format&fit=crop"
    ],
    description: "Explorador do 'Realismo Fantástico' polonês. Suas pinturas retratam um futuro pós-apocalíptico melancólico, focado na decadência, morte e arquiteturas monumentais impossíveis envoltas em névoa atmosférica.",
    analysis: {
      mainPrompt: "Dystopian surrealism, grand-scale post-apocalyptic ruins, intricate decaying textures, melancholic dreamscape atmosphere.",
      styleKeywords: ["Pesadelo", "Decadência", "Gótico Arcaico", "Etéreo", "Horror Barroco", "Escala Infinita"],
      lighting: "Névoa atmosférica de sol baixo, brilho quente entre sombras frias, luz suave filtrada através de partículas de poeira e ossos.",
      composition: "Escala monumental, perspectiva atmosférica, repetição de estruturas monolíticas, vastas paisagens de ossos e pedra esculpida.",
      technicalDetails: "Texturas finas de óleo, efeitos de pedra envelhecida, detalhes de linhas finas intrincadas, múltiplas camadas de neblina e haze.",
      subjectAnatomy: "Figuras humanoides murchas, estruturas ósseas expostas, entidades envoltas em mortalhas, figuras fundindo-se com a arquitetura em ruínas.",
      colorPalette: ["Siena Queimada", "Ocre Empoeirado", "Cinza Cinza", "Vermelho Enferrujado"]
    }
  },
  { 
    name: "Yoji Shinkawa", 
    style: "Nanquim Lavado / Concept Art", 
    images: [
      "https://images.unsplash.com/photo-1633167606207-d840b5070fc2?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800&auto=format&fit=crop"
    ],
    description: "Ícone do design conceitual japonês. Sua técnica de pinceladas expressivas e lavagem de nanquim (Sumi-e) funde a arte tradicional oriental com design militar e mecha futurista de alta tecnologia com fluidez absoluta.",
    analysis: {
      mainPrompt: "Ink wash concept art, expressive brush strokes, high-tech tactical design, fluid movement, minimalist background.",
      styleKeywords: ["Sumi-e", "Tático", "Respingos de Nanquim", "Mecha", "Fluidez", "Minimalismo Moderno"],
      lighting: "Luz direcional de alto contraste, uso do espaço branco como destaque, sombras nítidas com efeitos de sangramento de tinta.",
      composition: "Equilíbrio assimétrico, foco no personagem central, linhas dinâmicas diagonais, uso estratégico de espaço negativo.",
      technicalDetails: "Texturas de lavagem de tinta, efeitos de pincel seco, linhas gestuais rápidas, detalhamento técnico preciso em formas soltas.",
      subjectAnatomy: "Formas atléticas esbeltas, integração de equipamentos táticos, articulações mecânicas afiadas, máscaras faciais expressivas de tinta.",
      colorPalette: ["Preto Nanquim", "Branco Pergaminho", "Cinza Tático", "Oliva Suave"]
    }
  }
];

const Examples: React.FC = () => {
  const [artists, setArtists] = useState<ArtistStudy[]>(INITIAL_ARTISTS);
  const [selectedArtistIndex, setSelectedArtistIndex] = useState<number | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const selectedArtist = selectedArtistIndex !== null ? artists[selectedArtistIndex] : null;

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedArtistIndex !== null) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newArtists = [...artists];
        newArtists[selectedArtistIndex].images = [...newArtists[selectedArtistIndex].images, reader.result as string];
        setArtists(newArtists);
        setActiveImageIdx(newArtists[selectedArtistIndex].images.length - 1);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-16 animate-in fade-in max-w-screen-2xl mx-auto pb-32 text-white">
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-white/10 pb-10 gap-8">
        <div className="space-y-4">
          <h2 className="text-8xl font-display text-white uppercase tracking-tighter">Arquivo de <span className="text-vampire-red">Linhagem</span></h2>
          <p className="text-sm typewriter-text uppercase opacity-40 tracking-[0.5em]">Mapeamento Visual PT-BR // DNA Estético de Mestres</p>
        </div>
        {selectedArtist && (
          <button 
            onClick={() => { setSelectedArtistIndex(null); setActiveImageIdx(0); }} 
            className="px-10 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
          >
            ← Voltar para Galeria
          </button>
        )}
      </div>

      {!selectedArtist ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {artists.map((artist, idx) => (
            <div 
              key={idx} 
              onClick={() => setSelectedArtistIndex(idx)}
              className="group relative bg-black border border-white/10 overflow-hidden hover:border-vampire-red transition-all rounded-[3rem] shadow-2xl cursor-pointer"
            >
              <div className="aspect-[3/4] relative overflow-hidden">
                <img src={artist.images[0]} alt={artist.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 opacity-40 group-hover:opacity-100 scale-100 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90"></div>
                <div className="absolute bottom-10 left-10 right-10 space-y-2">
                  <h3 className="text-4xl font-display text-white uppercase tracking-wider">{artist.name}</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-vampire-red animate-pulse"></div>
                    <p className="text-[10px] font-mono text-vampire-red uppercase tracking-[0.2em]">{artist.style}</p>
                  </div>
                </div>
              </div>
              <div className="p-8 bg-black/80 flex justify-between items-center border-t border-white/5">
                <span className="text-[9px] typewriter-text uppercase opacity-40 tracking-widest">Estudo de DNA Disponível</span>
                <span className="text-[11px] text-vampire-red font-black">SCAN →</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="animate-in slide-in-from-right duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            {/* Coluna de Imagem e Galeria */}
            <div className="lg:col-span-4 space-y-10">
              <div className="space-y-6">
                <div className="aspect-[3/4] rounded-[3.5rem] overflow-hidden border border-vampire-red shadow-2xl shadow-vampire-red/10 relative group">
                  <img src={selectedArtist.images[activeImageIdx]} className="w-full h-full object-cover transition-all duration-700" alt={selectedArtist.name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                  <div className="absolute bottom-12 left-12">
                    <span className="text-[10px] font-black uppercase text-vampire-red tracking-widest bg-black/60 px-4 py-2 rounded-xl backdrop-blur-md mb-3 block w-fit">Sujeito Analisado</span>
                    <h3 className="text-6xl font-display text-white">{selectedArtist.name}</h3>
                  </div>
                </div>
                
                {/* Galeria de Miniaturas + Upload */}
                <div className="flex flex-wrap gap-4 justify-center">
                  {selectedArtist.images.map((img, i) => (
                    <button 
                      key={i} 
                      onClick={() => setActiveImageIdx(i)}
                      className={`w-20 h-20 rounded-2xl border-2 transition-all overflow-hidden ${activeImageIdx === i ? 'border-vampire-red scale-110 shadow-lg' : 'border-white/10 opacity-40 hover:opacity-100'}`}
                    >
                      <img src={img} className="w-full h-full object-cover" alt={`Obra ${i+1}`} />
                    </button>
                  ))}
                  <button 
                    onClick={() => uploadInputRef.current?.click()}
                    className="w-20 h-20 rounded-2xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center opacity-40 hover:opacity-100 hover:border-vampire-red transition-all gap-1 bg-white/5"
                    title="Adicionar Exemplo"
                  >
                    <span className="text-xl">+</span>
                    <span className="text-[8px] font-black uppercase">ADD</span>
                  </button>
                  <input type="file" ref={uploadInputRef} onChange={handleUploadImage} className="hidden" accept="image/*" />
                </div>
              </div>
              
              <div className="p-12 bg-black/60 border border-white/5 rounded-[3rem] space-y-8 shadow-xl">
                <h4 className="text-[11px] font-black uppercase text-vampire-red tracking-widest border-b border-white/5 pb-6">Sumário Biográfico</h4>
                <p className="text-base text-white/70 leading-relaxed italic">"{selectedArtist.description}"</p>
                
                <div className="space-y-4 pt-4">
                   <div className="flex flex-wrap gap-3">
                      {selectedArtist.analysis.styleKeywords?.map(kw => (
                        <span key={kw} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold uppercase text-white/50">{kw}</span>
                      ))}
                   </div>
                </div>
              </div>
            </div>

            {/* Mapeamento Técnico */}
            <div className="lg:col-span-8 space-y-12">
              <div className="p-12 bg-black border border-white/5 rounded-[4rem] space-y-12 shadow-2xl relative overflow-hidden backdrop-blur-3xl border-l-8 border-l-vampire-red">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                   <div className="space-y-6">
                      <label className="text-[11px] uppercase font-black text-vampire-red tracking-widest block">Matriz de Prompt Original (EN)</label>
                      <div className="p-8 bg-white/5 border border-white/5 rounded-[2rem] text-[13px] font-mono text-white/70 leading-relaxed min-h-[160px] shadow-inner">
                        {selectedArtist.analysis.mainPrompt}
                      </div>
                   </div>

                   <div className="space-y-6">
                      <label className="text-[11px] uppercase font-black text-vampire-red tracking-widest block">Assinatura Cromática</label>
                      <div className="grid grid-cols-2 gap-4">
                        {selectedArtist.analysis.colorPalette?.map(color => (
                          <div key={color} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5 shadow-sm">
                            <div className="w-6 h-6 rounded-full shadow-lg" style={{ backgroundColor: color.toLowerCase().includes('obsidiana') ? '#0a0a0a' : color.toLowerCase().includes('carmesim') ? '#990000' : color.toLowerCase().includes('verde') ? '#003300' : color.toLowerCase().includes('roxo') ? '#330033' : '#e8e8e8' }}></div>
                            <span className="text-[10px] font-black uppercase text-white/70">{color}</span>
                          </div>
                        ))}
                      </div>
                   </div>
                </div>

                <div className="h-px bg-white/10"></div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                  <div className="space-y-6">
                    <h5 className="text-[11px] font-black uppercase text-white/30 tracking-widest">Geometria de Cena</h5>
                    <p className="text-[13px] leading-relaxed text-white/70">{selectedArtist.analysis.composition}</p>
                  </div>
                  <div className="space-y-6">
                    <h5 className="text-[11px] font-black uppercase text-white/30 tracking-widest">DNA de Sujeito</h5>
                    <p className="text-[13px] leading-relaxed text-white/70">{selectedArtist.analysis.subjectAnatomy}</p>
                  </div>
                  <div className="space-y-6">
                    <h5 className="text-[11px] font-black uppercase text-white/30 tracking-widest">Configuração de Luz</h5>
                    <p className="text-[13px] leading-relaxed text-white/70">{selectedArtist.analysis.lighting}</p>
                  </div>
                </div>

                <div className="pt-12 flex justify-end">
                   <div className="text-[10px] typewriter-text uppercase opacity-20 tracking-[0.5em]">Análise Profunda // Vampire Engine PT-BR</div>
                </div>
              </div>

              <div className="p-16 border-2 border-dashed border-white/10 rounded-[4rem] text-center space-y-8 bg-black/40">
                <p className="text-lg typewriter-text opacity-40 uppercase tracking-[0.3em] leading-relaxed">Invoque esta linhagem no Scanner utilizando o nome do mestre ou injetando estas keywords no Editor de Matriz.</p>
                <div className="flex justify-center gap-12 opacity-30">
                  <span className="text-5xl">⚡</span>
                  <span className="text-5xl">🧬</span>
                  <span className="text-5xl">🛡️</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Examples;