
import React, { useState } from 'react';

interface Genre {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const GENRES: Genre[] = [
  { id: "horror", name: "Terror", description: "Atmosfera de suspense, sombras profundas e terror clássico", icon: "💀" },
  { id: "noir", name: "Noir", description: "Estética noir, alto contraste e tons dramáticos", icon: "🕵️" },
  { id: "western", name: "Western", description: "Clima faroeste, poeira e tons terrosos", icon: "🤠" },
  { id: "vintage", name: "Vintage", description: "Estética retro e nostálgica de décadas passadas", icon: "🎞️" },
  { id: "digital_art", name: "Arte Digital", description: "Estética de pintura digital e ilustração moderna", icon: "✏️" },
  { id: "steampunk", name: "Steampunk", description: "Engrenagens, vapor e tecnologia vitoriana", icon: "⚙️" },
  { id: "sci-fi", name: "Sci-Fi", description: "Ficção científica, futurismo e neon", icon: "🚀" }
];

interface GenreSelectorProps {
  selectedGenres: string[];
  onToggleGenre: (id: string) => void;
}

const GenreSelector: React.FC<GenreSelectorProps> = ({ selectedGenres, onToggleGenre }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_#fbbf24] ${selectedGenres.length > 0 ? 'bg-amber-400 shadow-amber-400 animate-pulse' : 'bg-amber-900'}`}></div>
          <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Combinação de Gêneros ({selectedGenres.length})</h3>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[9px] font-black text-slate-500 hover:text-amber-500 uppercase tracking-widest transition-colors flex items-center gap-2"
        >
          {isExpanded ? '[ Selar Gêneros ]' : '[ Definir Gêneros ]'}
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {selectedGenres.length > 0 && !isExpanded && (
        <div className="flex flex-wrap justify-center gap-2 animate-in fade-in zoom-in-95 duration-300">
          {selectedGenres.map(id => {
            const genre = GENRES.find(g => g.id === id);
            return (
              <div key={id} className="px-3 py-1.5 rounded-lg bg-amber-950/20 border border-amber-500/30 text-amber-400 text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                <span>{genre?.name}</span>
                <button onClick={() => onToggleGenre(id)} className="hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {isExpanded && (
        <div className="p-6 bg-black/60 rounded-[2rem] border border-amber-900/20 animate-in slide-in-from-top-4 fade-in duration-500">
          <div className="grid grid-cols-2 gap-3">
            {GENRES.map((genre) => (
              <button
                key={genre.id}
                onClick={() => onToggleGenre(genre.id)}
                className={`
                  p-4 rounded-2xl text-left transition-all border group relative
                  ${selectedGenres.includes(genre.id)
                    ? 'bg-amber-950/40 text-white border-amber-500/50 shadow-[0_0_15px_rgba(251,191,36,0.2)]' 
                    : 'bg-black/60 text-slate-500 border-amber-900/5 hover:border-amber-500/30'
                  }
                `}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className={`text-[9px] font-black uppercase tracking-widest ${selectedGenres.includes(genre.id) ? 'text-amber-400' : 'group-hover:text-amber-500'}`}>
                    {genre.name}
                  </h4>
                  <span className="text-sm">{genre.icon}</span>
                </div>
                <p className="text-[8px] font-medium leading-tight opacity-60">
                  {genre.description}
                </p>
              </button>
            ))}
          </div>
          <div className="pt-4 mt-4 border-t border-amber-900/10 flex justify-center">
             <button 
              onClick={() => {
                selectedGenres.forEach(g => onToggleGenre(g));
              }}
              className="text-[8px] font-black text-slate-600 hover:text-amber-500 uppercase tracking-widest transition-colors"
            >
              [ Limpar Todos os Gêneros ]
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenreSelector;