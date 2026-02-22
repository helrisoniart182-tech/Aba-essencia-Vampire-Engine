
import React, { useRef, useState } from 'react';

interface HeaderProps {
  currentView: 'analyzer' | 'library' | 'examples' | 'generator' | 'editor' | 'cooked' | 'concepts' | 'fusion' | 'alquimia' | 'chimera' | 'backgroundLab' | 'headswap';
  onViewChange: (view: 'analyzer' | 'library' | 'examples' | 'generator' | 'editor' | 'cooked' | 'concepts' | 'fusion' | 'alquimia' | 'chimera' | 'backgroundLab' | 'headswap') => void;
  onBackgroundUpload: (file: File) => void;
  onResetBackground: () => void;
  hasCustomBg: boolean;
  bgOpacity?: number;
  onOpacityChange?: (val: number) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange, onBackgroundUpload, onResetBackground, hasCustomBg, bgOpacity = 0.7, onOpacityChange }) => {
  const bgInputRef = useRef<HTMLInputElement>(null);
  const [showBgSettings, setShowBgSettings] = useState(false);

  const NavItem = ({ id, label, icon }: { id: string, label: string, icon: React.ReactNode }) => {
    const isCooked = id === 'cooked';
    return (
      <button 
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onViewChange(id as any);
        }} 
        className={`flex flex-col items-center gap-2 group transition-all pb-1 border-b-2 cursor-pointer outline-none pointer-events-auto relative z-[10001] 
          ${isCooked ? 'px-4 py-1 bg-vampire-red/5 rounded-t-xl border-vampire-red/20' : ''}
          ${currentView === id ? 'text-vampire-red border-vampire-red' : 'text-vampire-paper/20 border-transparent hover:text-vampire-red hover:border-vampire-red/30'}`}
      >
        <div className={`vampire-icon transition-transform group-hover:scale-110 group-active:scale-95 pointer-events-none 
          ${isCooked ? 'text-vampire-red drop-shadow-[0_0_8px_rgba(153,15,2,0.5)]' : ''}
          ${currentView === id ? 'active animate-blood-pulse' : ''}`}>
          {icon}
        </div>
        <span className={`text-[9px] font-mono font-black uppercase tracking-[0.2em] transition-all pointer-events-none 
          ${isCooked ? 'text-vampire-red font-display italic tracking-[0.3em]' : ''}
          ${currentView === id ? 'text-vampire-red opacity-100' : 'opacity-40 group-hover:opacity-80'}`}>
          {label}
        </span>
      </button>
    );
  };

  return (
    <header className="py-5 px-6 sm:px-12 border-b border-white/5 bg-vampire-black/95 backdrop-blur-xl sticky top-0 z-[10000] w-full pointer-events-auto">
      <div className="max-w-screen-2xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-8">
        <div 
          className="flex flex-col cursor-pointer group shrink-0 relative z-[10001]" 
          onClick={() => onViewChange('analyzer')}
          data-tooltip="Vampire Engine: Clique para retornar ao Scanner Inicial."
        >
          <h1 className="text-4xl font-display tracking-tighter text-vampire-paper leading-none group-hover:text-vampire-red transition-all">
            VAMPIRE <span className="text-vampire-red">ENGINE</span>
          </h1>
          <span className="text-[8px] typewriter-text uppercase opacity-40 mt-1 tracking-[0.5em] font-black text-vampire-silver">PROTOCOLO DE REENGENHARIA v7.6.5</span>
        </div>

        <nav className="flex flex-wrap gap-x-5 gap-y-4 justify-center items-end relative z-[10001] pointer-events-auto">
          <NavItem id="analyzer" label="Scanner" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.644C3.399 8.044 7.425 5 12 5c4.575 0 8.581 3.044 11.364 6.678a1.012 1.012 0 010 .644C20.601 15.956 16.575 19 12 19c-4.575 0-8.581-3.044-11.364-6.678z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          } />
          <NavItem id="generator" label="Gênese" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
            </svg>
          } />
          <NavItem id="alquimia" label="Alquimia" icon={
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v1.242c0 .289.106.56.297.77l3.996 4.398c.191.21.297.481.297.77v3.541a.75.75 0 01-.22.53L12 16.5m0 0v-4.5m0 4.5l-2.03-2.03a.75.75 0 00-.53-.22H5.9a.75.75 0 00-.53.22L12 16.5z" />
            </svg>
          } />
          <NavItem id="fusion" label="Fusão" icon={
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.5l-3.33-3.33a2.5 2.5 0 10-3.54 3.54L8.5 13" />
            </svg>
          } />
          <NavItem id="chimera" label="Quimera" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          } />
          <NavItem id="headswap" label="Troca" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-3-3v6m-9-6a9 9 0 1118 0 9 9 0 01-18 0z" />
            </svg>
          } />
          <NavItem id="backgroundLab" label="Domínio" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
            </svg>
          } />
          <NavItem id="editor" label="Edição" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
            </svg>
          } />
          <NavItem id="cooked" label="Essência" icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
            </svg>
          } />
          <NavItem id="concepts" label="Cripta" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6" />
            </svg>
          } />
          <NavItem id="library" label="Arquivo" icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5" />
            </svg>
          } />
        </nav>
        
        <div className="flex items-center gap-4 relative shrink-0 z-[10001] pointer-events-auto">
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); setShowBgSettings(!showBgSettings); }} 
              data-tooltip="Configurações: Ajuste o fundo da interface e a opacidade neural."
              className={`vampire-icon transition-colors p-2 rounded-full hover:bg-vampire-red/10 cursor-pointer ${hasCustomBg ? 'text-vampire-red' : 'text-vampire-paper/40 hover:text-vampire-red'}`}
            >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>

            {showBgSettings && (
              <div className="absolute top-full mt-4 right-0 bg-vampire-black/95 border border-white/10 p-6 rounded-2xl shadow-2xl backdrop-blur-2xl w-64 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[9px] font-black uppercase text-vampire-red tracking-[0.3em] block text-center">Interface Neural</label>
                    <div className="flex flex-col gap-2">
                      <button 
                        type="button"
                        onClick={() => bgInputRef.current?.click()} 
                        className="btn-grunge !text-[8px]"
                      >Sincronizar Matriz</button>
                      {hasCustomBg && (
                        <button 
                          type="button"
                          onClick={onResetBackground} 
                          className="px-4 py-2 border border-white/10 text-vampire-red text-[8px] font-black uppercase rounded hover:bg-white/5 transition-all"
                        >Purgar</button>
                      )}
                    </div>
                  </div>
                  
                  {hasCustomBg && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <label className="text-[8px] font-black uppercase text-white/40 tracking-widest">Opacidade</label>
                        <span className="text-[8px] font-mono text-vampire-red">{(bgOpacity * 100).toFixed(0)}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" max="1" step="0.01" 
                        value={bgOpacity} 
                        onChange={(e) => onOpacityChange?.(parseFloat(e.target.value))}
                        className="w-full accent-vampire-red h-1 bg-white/5 rounded-full appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            <input type="file" ref={bgInputRef} onChange={(e) => e.target.files?.[0] && onBackgroundUpload(e.target.files[0])} className="hidden" accept="image/*" />
        </div>
      </div>
    </header>
  );
};

export default Header;
