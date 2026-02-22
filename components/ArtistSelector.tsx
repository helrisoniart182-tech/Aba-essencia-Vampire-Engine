
import React, { useState } from 'react';

interface ArtistCategory {
  name: string;
  artists: string[];
}

const ARTIST_CATEGORIES: ArtistCategory[] = [
  {
    name: "Mestres do Macabro",
    artists: ["Tim Bradstreet", "Tim Burton", "H.R. Giger", "Zdzisław Beksiński", "Francisco Goya", "Francis Bacon"]
  },
  {
    name: "Ilustração & Comics",
    artists: ["Mike Mignola", "Todd McFarlane", "Bill Sienkiewicz", "Frank Frazetta", "Simon Bisley", "Dave McKean"]
  },
  {
    name: "Anime & Mangá Sombrio",
    artists: ["Kentaro Miura", "Junji Ito", "Yoshitaka Amano", "Katsuhiro Otomo", "Satoshi Kon", "Takeshi Obata"]
  },
  {
    name: "Fotografia & Cinema",
    artists: ["Gregory Crewdson", "Diane Arbus", "Roger Deakins", "Clive Barker", "Guillermo del Toro", "Caravaggio"]
  }
];

interface ArtistSelectorProps {
  selectedArtists: string[];
  onToggleArtist: (name: string) => void;
}

const ArtistSelector: React.FC<ArtistSelectorProps> = ({ selectedArtists, onToggleArtist }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_#a855f7] ${selectedArtists.length > 0 ? 'bg-purple-400 shadow-purple-400 animate-pulse' : 'bg-purple-900'}`}></div>
          <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.4em]">Linhagem de Mestres (Artistas)</h3>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[9px] font-black text-slate-500 hover:text-purple-400 uppercase tracking-widest transition-colors flex items-center gap-2"
        >
          {isExpanded ? '[ Fechar Galeria ]' : '[ Invocar Linhagem ]'}
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {selectedArtists.length > 0 && !isExpanded && (
        <div className="flex flex-wrap justify-center gap-2 animate-in fade-in zoom-in-95 duration-300">
          {selectedArtists.map(artist => (
            <div key={artist} className="px-3 py-1.5 rounded-lg bg-purple-950/20 border border-purple-500/30 text-purple-300 text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
              <span>{artist}</span>
              <button onClick={() => onToggleArtist(artist)} className="hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {isExpanded && (
        <div className="p-6 bg-horror-black/60 rounded-[2rem] border border-purple-900/20 animate-in slide-in-from-top-4 fade-in duration-500 max-h-[400px] overflow-y-auto scrollbar-hide">
          <div className="space-y-6">
            {ARTIST_CATEGORIES.map((cat) => (
              <div key={cat.name} className="space-y-3">
                <h4 className="text-[8px] font-black text-slate-500 uppercase tracking-widest px-2">{cat.name}</h4>
                <div className="flex flex-wrap gap-2">
                  {cat.artists.map((artist) => (
                    <button
                      key={artist}
                      onClick={() => onToggleArtist(artist)}
                      className={`
                        px-3 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all border
                        ${selectedArtists.includes(artist)
                          ? 'bg-purple-600 text-white border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
                          : 'bg-horror-obsidian/60 text-slate-500 border-purple-900/10 hover:border-purple-500/40 hover:text-purple-400'
                        }
                      `}
                    >
                      {artist}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          <div className="pt-6 mt-4 border-t border-purple-900/10 flex justify-center">
            <button 
              onClick={() => {
                selectedArtists.forEach(a => onToggleArtist(a));
              }}
              className="text-[8px] font-black text-slate-600 hover:text-purple-400 uppercase tracking-widest transition-colors"
            >
              [ Dissolver Linhagem ]
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArtistSelector;