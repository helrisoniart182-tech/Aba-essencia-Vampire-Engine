
import React, { useState } from 'react';
import { animeArtists, AnimeArtist } from '../data/animeArtists';

interface AnimeStylesProps {
  onBack: () => void;
}

const AnimeStyles: React.FC<AnimeStylesProps> = ({ onBack }) => {
  const [selectedArtist, setSelectedArtist] = useState<AnimeArtist | null>(null);

  if (selectedArtist) {
    return (
      <div className="space-y-12 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-center border-b border-white/10 pb-8 gap-6">
          <div className="text-center md:text-left">
            <h2 className="text-6xl font-display text-white uppercase tracking-tighter">{selectedArtist.name}</h2>
            <p className="text-sm typewriter-text uppercase opacity-40 tracking-[0.4em]">Mapeamento de Estilo Anime/Mangá</p>
          </div>
          <button 
            onClick={() => setSelectedArtist(null)}
            className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
          >
            ← Voltar para a Galeria de Artistas
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-center text-[10px] font-bold uppercase tracking-widest opacity-50">Arte Original</h3>
            <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {selectedArtist.originalArtUrl ? <img src={selectedArtist.originalArtUrl} alt={`Original by ${selectedArtist.name}`} className="w-full h-full object-contain" /> : <div className="w-full h-full flex items-center justify-center text-white/20">N/A</div>}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-center text-[10px] font-bold uppercase tracking-widest opacity-50">"Anime Character by..."</h3>
            <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {selectedArtist.animeCharacterByUrl ? <img src={selectedArtist.animeCharacterByUrl} alt={`Anime Character by ${selectedArtist.name}`} className="w-full h-full object-contain" /> : <div className="w-full h-full flex items-center justify-center text-white/20">N/A</div>}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-center text-[10px] font-bold uppercase tracking-widest opacity-50">"Manga Kitsune Woman by..."</h3>
            <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {selectedArtist.mangaKitsuneWomanByUrl ? <img src={selectedArtist.mangaKitsuneWomanByUrl} alt={`Manga Kitsune by ${selectedArtist.name}`} className="w-full h-full object-contain" /> : <div className="w-full h-full flex items-center justify-center text-white/20">N/A</div>}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-center text-[10px] font-bold uppercase tracking-widest opacity-50">"Anthro Mouse Warrior by..."</h3>
            <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {selectedArtist.anthroMouseWarriorByUrl ? <img src={selectedArtist.anthroMouseWarriorByUrl} alt={`Anthro Mouse by ${selectedArtist.name}`} className="w-full h-full object-contain" /> : <div className="w-full h-full flex items-center justify-center text-white/20">N/A</div>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in">
      <div className="flex flex-col md:flex-row justify-between items-center border-b border-white/10 pb-8 gap-6">
        <div className="text-center md:text-left">
          <h2 className="text-7xl font-display text-white uppercase tracking-tighter">Estilos de <span className="text-vampire-red">Anime & Mangá</span></h2>
          <p className="text-sm typewriter-text uppercase opacity-40 tracking-[0.5em]">DNA de Artistas Mapeado</p>
        </div>
        <button 
          onClick={onBack}
          className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
        >
          ← Voltar para Conceitos
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {animeArtists.map((artist) => (
          <button
            key={artist.name}
            onClick={() => setSelectedArtist(artist)}
            style={{ backgroundImage: `url(${artist.animeCharacterByUrl || artist.originalArtUrl})` }}
            className="group relative p-6 bg-cover bg-center border border-white/5 hover:border-vampire-red/50 transition-all flex flex-col items-center justify-end text-center shadow-lg rounded-2xl h-48 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent group-hover:from-black/70 transition-all"></div>
            <h3 className="relative z-10 text-sm font-bold tracking-tight text-white/80 group-hover:text-white transition-colors">{artist.name}</h3>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AnimeStyles;