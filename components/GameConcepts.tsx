
import React, { useState } from 'react';
import { gameConcepts, GameConcept } from '../data/gameConcepts';

interface GameConceptsProps {
  onBack: () => void;
}

const GameConcepts: React.FC<GameConceptsProps> = ({ onBack }) => {
  const [selectedGame, setSelectedGame] = useState<GameConcept | null>(null);

  if (selectedGame) {
    return (
      <div className="space-y-12 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-center border-b border-white/10 pb-8 gap-6">
            <div className="text-center md:text-left">
                <h2 className="text-6xl font-display text-white uppercase tracking-tighter">{selectedGame.name}</h2>
                <p className="text-sm typewriter-text uppercase opacity-40 tracking-[0.4em]">Mapeamento de Arte Conceitual</p>
            </div>
            <button 
                onClick={() => setSelectedGame(null)}
                className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
            >
                ← Voltar para a Lista de Jogos
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
                <h3 className="text-center text-sm font-bold uppercase tracking-widest opacity-50">Arte de Personagem</h3>
                <div className="aspect-[2/3] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                    <img src={selectedGame.characterArtUrl} alt={`${selectedGame.name} Character Art`} className="w-full h-full object-contain" />
                </div>
            </div>
            <div className="space-y-4">
                <h3 className="text-center text-sm font-bold uppercase tracking-widest opacity-50">Arte de Ambiente</h3>
                <div className="aspect-[3/2] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                     <img src={selectedGame.environmentArtUrl} alt={`${selectedGame.name} Environment Art`} className="w-full h-full object-contain" />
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
              <h2 className="text-7xl font-display text-white uppercase tracking-tighter">Arquivo de <span className="text-vampire-red">Conceitos de Jogos</span></h2>
              <p className="text-sm typewriter-text uppercase opacity-40 tracking-[0.5em]">Estilos de Arte em Jogos</p>
            </div>
            <button 
                onClick={onBack}
                className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
            >
                ← Voltar para Conceitos
            </button>
        </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {gameConcepts.map((game) => (
          <button
            key={game.name}
            onClick={() => setSelectedGame(game)}
            style={{ backgroundImage: `url(${game.characterArtUrl})` }}
            className="group relative p-6 bg-cover bg-center border border-white/5 hover:border-vampire-red/50 transition-all flex flex-col items-center justify-end text-center shadow-lg rounded-2xl h-48 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent group-hover:from-black/70 transition-all"></div>
            <h3 className="relative z-10 text-sm font-bold tracking-tight text-white/80 group-hover:text-white transition-colors">{game.name}</h3>
          </button>
        ))}
      </div>
    </div>
  );
};

export default GameConcepts;