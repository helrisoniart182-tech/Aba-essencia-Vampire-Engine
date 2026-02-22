
import React, { useState } from 'react';

interface Style {
  name: string;
  description: string;
}

const STYLES: Style[] = [
  { name: "Fotorrealista Realista", description: "Fidelidade fotográfica absoluta, texturas de pele hiper-detalhadas e iluminação natural de alta precisão." },
  { name: "Ultra Realista 8K", description: "Máxima definição técnica, poros visíveis, micro-detalhes de superfície e renderização de elite." },
  { name: "Vampiro: A Máscara ID", description: "Identidade visual e clima de horror gótico inspirados nas ilustrações do livro de RPG Vampiro: A Máscara, com ênfase em Tim Bradstreet, Michael Gaydos e Tomasz Arfert." },
  { name: "Estilo Anime Adulto", description: "Estética mangá sofisticada, traços limpos, iluminação dramática e proporções estilizadas de alta qualidade." },
  { name: "Ilustração Digital", description: "Pintura digital técnica com foco em pinceladas controladas e harmonia cromática avançada." },
  { name: "Cyberpunk", description: "Cenários saturados de neon, alta tecnologia integrada, distopia urbana e luzes volumétricas." },
  { name: "Gótico Profundo", description: "Sombras densas (chiaroscuro), arquitetura vitoriana/medieval e atmosfera melancólica obscura." },
  { name: "Fantasia Épica", description: "Elementos mágicos ornamentados, cenários majestosos de outro mundo e detalhes épicos." },
  { name: "Vaporwave Retro", description: "Estética anos 80/90, tons pastéis, glitches digitais e iconografia neoclássica." },
  { name: "Bio-Mecânico Giger", description: "Fusão de tecidos orgânicos com máquinas frias, texturas biomecânicas e horror tecnológico." },
  { name: "Óleo Clássico", description: "Textura de tela, pinceladas ricas em empastamento e iluminação técnica renascentista." }
];

interface StyleSelectorProps {
  selectedStyles: string[];
  onToggleStyle: (style: string) => void;
  customStyles: string[];
  onAddCustomStyle: (style: string) => void;
  onRemoveCustomStyle: (style: string) => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ 
  selectedStyles, 
  onToggleStyle, 
  customStyles, 
  onAddCustomStyle, 
  onRemoveCustomStyle 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (inputValue.trim()) {
      onAddCustomStyle(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${(selectedStyles.length > 0 || customStyles.length > 0) ? 'bg-vampire-red animate-pulse shadow-[0_0_8px_#990f02]' : 'bg-white/20'}`}></div>
          <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em]">Filtros de Estética ({selectedStyles.length + customStyles.length})</h3>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[9px] font-black text-slate-500 hover:text-vampire-red uppercase tracking-widest transition-colors flex items-center gap-2"
        >
          {isExpanded ? '[ Selar Grimório ]' : '[ Customizar Linhagem ]'}
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      <div className="flex gap-2 px-2">
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Keyword rápida (ex: 'neon')..."
          className="flex-grow bg-black/60 border border-white/5 text-[10px] px-4 py-2 text-white outline-none focus:border-vampire-red/20 rounded-lg transition-all font-mono"
        />
        <button onClick={handleAdd} className="bg-white/5 border border-white/10 text-white/60 px-3 py-2 text-[8px] font-black uppercase rounded-lg hover:bg-vampire-red hover:text-white transition-all">Add</button>
      </div>

      {(selectedStyles.length > 0 || customStyles.length > 0) && !isExpanded && (
        <div className="flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-300">
           <div className="flex flex-wrap justify-center gap-2 px-2">
             {selectedStyles.map(styleName => (
               <div key={styleName} className="px-3 py-1.5 rounded-xl bg-vampire-red/10 border border-vampire-red/30 text-vampire-red text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                 <span>{styleName}</span>
                 <button onClick={() => onToggleStyle(styleName)} className="hover:text-white transition-colors">✕</button>
               </div>
             ))}
             {customStyles.map(styleName => (
               <div key={styleName} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white/40 text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                 <span>{styleName}</span>
                 <button onClick={() => onRemoveCustomStyle(styleName)} className="hover:text-white transition-colors">✕</button>
               </div>
             ))}
           </div>
        </div>
      )}

      {isExpanded && (
        <div className="p-6 bg-vampire-dark/90 rounded-[2.5rem] border border-white/5 animate-in slide-in-from-top-4 fade-in duration-500 space-y-6 shadow-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STYLES.map((style) => (
              <button
                key={style.name}
                onClick={() => onToggleStyle(style.name)}
                className={`
                  p-4 rounded-2xl text-left transition-all border group
                  ${selectedStyles.includes(style.name) 
                    ? 'bg-vampire-red text-white border-vampire-red shadow-lg' 
                    : 'bg-black/60 text-slate-500 border-white/5 hover:border-white/20'
                  }
                `}
              >
                <h4 className={`text-[9px] font-black uppercase tracking-widest mb-1 ${selectedStyles.includes(style.name) ? 'text-white' : 'text-vampire-red/60'}`}>
                  {style.name}
                </h4>
                <p className="text-[8px] font-medium leading-tight opacity-40 line-clamp-2">
                  {style.description}
                </p>
              </button>
            ))}
          </div>
          
          <div className="pt-4 border-t border-white/5 flex justify-center">
            <button 
              onClick={() => {
                selectedStyles.forEach(s => onToggleStyle(s));
                customStyles.forEach(s => onRemoveCustomStyle(s));
              }}
              className="text-[9px] font-black text-white/20 hover:text-red-500 uppercase tracking-widest transition-colors"
            >
              [ Limpar Filtros ]
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StyleSelector;
