
import React, { useState } from 'react';
import { cartoonArtists, CartoonArtist } from '../data/cartoonArtists';

interface CartoonStylesProps {
  onBack: () => void;
}

const CartoonStyles: React.FC<CartoonStylesProps> = ({ onBack }) => {
  const [selectedArtist, setSelectedArtist] = useState<CartoonArtist | null>(null);

  if (selectedArtist) {
    return (
      <div className="space-y-12 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-center border-b border-white/10 pb-8 gap-6">
          <div className="text-center md:text-left">
            <h2 className="text-6xl font-display text-white uppercase tracking-tighter">{selectedArtist.name}</h2>
            <p className="text-sm typewriter-text uppercase opacity-40 tracking-[0.4em]">Mapeamento de Estilo Comics/Cartoons</p>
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
              {selectedArtist.originalArtUrl && <img src={selectedArtist.originalArtUrl} alt={`Original by ${selectedArtist.name}`} className="w-full h-full object-contain" />}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-center text-[10px] font-bold uppercase tracking-widest opacity-50">"Character by..."</h3>
            <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {selectedArtist.characterByUrl && <img src={selectedArtist.characterByUrl} alt={`Character by ${selectedArtist.name}`} className="w-full h-full object-contain" />}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-center text-[10px] font-bold uppercase tracking-widest opacity-50">"Cartoon Character by..."</h3>
            <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {selectedArtist.cartoonCharacterByUrl && <img src={selectedArtist.cartoonCharacterByUrl} alt={`Cartoon by ${selectedArtist.name}`} className="w-full h-full object-contain" />}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-center text-[10px] font-bold uppercase tracking-widest opacity-50">"Comic Book Superhero by..."</h3>
            <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {selectedArtist.comicBookSuperheroByUrl && <img src={selectedArtist.comicBookSuperheroByUrl} alt={`Superhero by ${selectedArtist.name}`} className="w-full h-full object-contain" />}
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
          <h2 className="text-7xl font-display text-white uppercase tracking-tighter">Estilos de <span className="text-vampire-red">Comics & Cartoons</span></h2>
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
        {cartoonArtists.map((artist) => (
          <button
            key={artist.name}
            onClick={() => setSelectedArtist(artist)}
            style={{ backgroundImage: `url(${artist.characterByUrl})` }}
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

export default CartoonStyles;