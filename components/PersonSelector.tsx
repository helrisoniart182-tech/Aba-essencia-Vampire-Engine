
import React, { useState } from 'react';

interface Category {
  name: string;
  people: string[];
}

const CATEGORIES: Category[] = [
  {
    name: "Músicos",
    people: [
      "Rihanna", "Billie Eilish", "The Weeknd", "Doja Cat", "Travis Scott", "Taylor Swift", 
      "Lana Del Rey", "Beyoncé", "Lady Gaga", "Drake", "Kanye West", "Ariana Grande", 
      "Dua Lipa", "Shakira", "SZA", "Rosalia", "Eminem", "Post Malone", "Katy Perry"
    ]
  },
  {
    name: "Atores",
    people: [
      "Zendaya", "Henry Cavill", "Margot Robbie", "Timothée Chalamet", "Ana de Armas", 
      "Tom Hardy", "Jenna Ortega", "Scarlett Johansson", "Cillian Murphy", "Robert Downey Jr", 
      "Johnny Depp", "Gal Gadot", "Ryan Reynolds", "Angelina Jolie", "Leonardo DiCaprio",
      "Millie Bobby Brown", "Brad Pitt", "Keanu Reeves", "Florence Pugh"
    ]
  },
  {
    name: "Ícones & Influência",
    people: [
      "Elon Musk", "Lionel Messi", "Cristiano Ronaldo", "Kylie Jenner", "Kim Kardashian", 
      "Neymar Jr", "Marilyn Monroe", "Mark Zuckerberg", "Oprah", "Serena Williams", 
      "Lewis Hamilton", "Jeff Bezos", "Michael Jordan", "Bella Hadid", "Gisele Bündchen"
    ]
  }
];

interface PersonSelectorProps {
  selectedPerson: string | null;
  onSelectPerson: (name: string | null) => void;
}

const PersonSelector: React.FC<PersonSelectorProps> = ({ selectedPerson, onSelectPerson }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_#7c3aed] ${selectedPerson ? 'bg-green-500 shadow-green-500 animate-pulse' : 'bg-horror-purple'}`}></div>
          <h3 className="text-[10px] font-black text-horror-purple uppercase tracking-[0.4em]">Invocação de Persona</h3>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[9px] font-black text-slate-500 hover:text-horror-purple uppercase tracking-widest transition-colors flex items-center gap-2"
        >
          {isExpanded ? '[ Fechar Grimório ]' : '[ Abrir Seleção de Elenco ]'}
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {selectedPerson && !isExpanded && (
        <div className="flex justify-center animate-in fade-in zoom-in-95 duration-300">
           <div className="px-4 py-2 rounded-xl bg-horror-purple/20 border border-horror-purple/40 text-horror-purple text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
             <span>Receptáculo Ativo: {selectedPerson}</span>
             <button onClick={() => onSelectPerson(null)} className="hover:text-white transition-colors">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
               </svg>
             </button>
           </div>
        </div>
      )}

      {isExpanded && (
        <div className="space-y-8 p-6 bg-horror-black/40 rounded-[2rem] border border-horror-purple/10 animate-in slide-in-from-top-4 fade-in duration-500">
          <div className="grid grid-cols-1 gap-8">
            {CATEGORIES.map((cat) => (
              <div key={cat.name} className="space-y-4">
                <div className="flex items-center gap-2 opacity-50">
                  <div className="h-px flex-grow bg-gradient-to-r from-transparent via-horror-purple/30 to-transparent"></div>
                  <h4 className="text-[8px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">{cat.name}</h4>
                  <div className="h-px flex-grow bg-gradient-to-r from-transparent via-horror-purple/30 to-transparent"></div>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {cat.people.map((person) => (
                    <button
                      key={person}
                      onClick={() => {
                        onSelectPerson(selectedPerson === person ? null : person);
                        // Opcional: fechar ao selecionar? 
                        // setIsExpanded(false); 
                      }}
                      className={`
                        px-3 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all border
                        ${selectedPerson === person 
                          ? 'bg-horror-purple text-white border-horror-purple shadow-[0_0_15px_rgba(124,58,237,0.4)] scale-110 z-10' 
                          : 'bg-horror-obsidian/60 text-slate-500 border-horror-purple/5 hover:border-horror-purple/30 hover:text-horror-purple hover:bg-horror-purple/5'
                        }
                      `}
                    >
                      {person}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          <div className="pt-4 border-t border-horror-purple/5 text-center">
            <button 
              onClick={() => onSelectPerson(null)}
              className="text-[8px] font-black text-red-500/50 hover:text-red-500 uppercase tracking-widest transition-colors"
            >
              [ Limpar Todas as Invocações ]
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonSelector;