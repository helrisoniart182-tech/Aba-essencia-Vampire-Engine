
import React, { useState } from 'react';
import GameConcepts from './GameConcepts';
import PunkStyles from './PunkStyles';
import CreatureStyles from './CreatureStyles';
import CartoonStyles from './CartoonStyles';
import AnimeStyles from './AnimeStyles';

const ConceptsHub: React.FC = () => {
  const [view, setView] = useState<'hub' | 'games' | 'styles' | 'creatures' | 'cartoons' | 'anime'>('hub');

  const CategoryCard = ({ id, title, sub, img, icon }: any) => (
    <button
      onClick={(e) => {
          e.preventDefault();
          setView(id);
      }}
      className="group relative bg-black border border-white/10 overflow-hidden hover:border-vampire-red transition-all rounded-[4rem] shadow-2xl cursor-pointer p-12 flex flex-col justify-end items-start text-left h-[450px] w-full pointer-events-auto"
    >
      <div className="absolute inset-0 z-0 pointer-events-none">
         <img src={img} alt={title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 opacity-20 group-hover:opacity-60 transition-all duration-700 scale-110 group-hover:scale-100"/>
         <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>
      </div>
      
      {/* Ícone de Fundo Gigante */}
      <div className="absolute top-12 right-12 opacity-10 group-hover:opacity-30 group-hover:text-vampire-red transition-all duration-500 scale-150 group-hover:scale-[2] rotate-12 pointer-events-none">
        {icon}
      </div>

      <div className="relative z-10 space-y-3 pointer-events-none">
        <div className="flex items-center gap-4">
           <div className="w-8 h-1 bg-vampire-red group-hover:w-16 transition-all duration-500"></div>
           <span className="text-[10px] typewriter-text uppercase opacity-40 tracking-[0.4em]">{sub}</span>
        </div>
        <h3 className="text-6xl font-display text-white uppercase tracking-tighter leading-none group-hover:translate-x-2 transition-transform duration-500">{title}</h3>
      </div>
    </button>
  );

  if (view === 'games') return <div className="animate-in fade-in zoom-in-95 duration-500"><GameConcepts onBack={() => setView('hub')} /></div>;
  if (view === 'styles') return <div className="animate-in fade-in zoom-in-95 duration-500"><PunkStyles onBack={() => setView('hub')} /></div>;
  if (view === 'creatures') return <div className="animate-in fade-in zoom-in-95 duration-500"><CreatureStyles onBack={() => setView('hub')} /></div>;
  if (view === 'cartoons') return <div className="animate-in fade-in zoom-in-95 duration-500"><CartoonStyles onBack={() => setView('hub')} /></div>;
  if (view === 'anime') return <div className="animate-in fade-in zoom-in-95 duration-500"><AnimeStyles onBack={() => setView('hub')} /></div>;

  return (
    <div className="space-y-16 animate-in fade-in pb-20">
      <div className="text-center space-y-6 max-w-2xl mx-auto">
        <h2 className="text-8xl font-display text-white uppercase tracking-tighter">
          Grimório de <span className="text-vampire-red">Linhagens</span>
        </h2>
        <p className="text-sm typewriter-text uppercase opacity-40 tracking-[0.5em] leading-relaxed">
          Navegue pelas bibliotecas de DNA visual para injetar parâmetros de mestres em sua gênese.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 max-w-screen-2xl mx-auto pointer-events-auto">
        <CategoryCard 
          id="games" 
          title="Jogos" 
          sub="Concept Art Matrix"
          img="https://lh6.googleusercontent.com/eBi6_6RI5zM1loOnuCTH8qyndMNZhgNh1aILNZamXEwEE2mN6Ccetsyg7ErHlnOswSGhJtt-LfhaFqMozFi4hQ3GBKZcv3GlYhk4IAqtvf4_GFa6GcCjaD_zdlJ5bnGJHujhWK2ad-Q4lP8eaHglWvE"
          icon={<svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21" /></svg>}
        />
        
        <CategoryCard 
          id="styles" 
          title="Punk" 
          sub="Distopian Variations"
          img="https://lh3.googleusercontent.com/jCdlx69edL5s2szzRgGNTVRX3R43xMnMP8P-Fm6hUnTOvixiwehZcMVerybv5qAIGvPIUNTpT0ifDnCRj_dcIJqB77smIPWOo3bdPxKM65DS8JOEG_ZH1ir1r15RmzslhKZIKbSNNZ75tw8kyBP8dcs"
          icon={<svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
        />

        <CategoryCard 
          id="creatures" 
          title="Criaturas" 
          sub="Anatomy of Horrors"
          img="https://lh5.googleusercontent.com/ziEOzY4sFdCXoduZnOzDYofrxkc1PIfaK2dhSlDh1j_-gnOz12FEKLKI6OorQTubiBUYCa4DNF_YMdYIWeERk9HWEnIjDTeWpAfuKsKoZZo6zjSL67FNbo27tFFCH4PmlZnTNYE6wvg_o90vPWYuHSI"
          icon={<svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" /></svg>}
        />
        
        <CategoryCard 
          id="cartoons" 
          title="Comics" 
          sub="Graphic Ink Souls"
          img="https://lh4.googleusercontent.com/rl-WW8KTT8CpzwhHsKTlAX-gCvYQnSm0uqBIe9I2pQDgJecatZY0NqEOL8Sw-rHGo-VTJJh6sTvVaqN66gcImIOiJEw5jKYVNXPGUB7i-ncnBvx3T_Tqds97wKkPmhT4bSfPh7cL0hKF-r86F5w5lbg"
          icon={<svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>}
        />

        <CategoryCard 
          id="anime" 
          title="Anime" 
          sub="Nippon Bloodlines"
          img="https://lh6.googleusercontent.com/TMWrJ8ss0NPC71cEkgcRwuhKqkU1-xK4GWxpzcfXDU3M9wqspbE3U32ce_6IsbJrE8qVYlpTGUY0nUiOCpiRln5JZ6ondaJL22yGeS5xQL40NGK_eOtGHOebDxgG5qP-T5wbN9h5z4vJHAZ8deIjldw"
          icon={<svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>}
        />
      </div>
    </div>
  );
};

export default ConceptsHub;
