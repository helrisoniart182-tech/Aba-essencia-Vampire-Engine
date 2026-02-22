
import React, { useRef } from 'react';

interface ImageSelectorProps {
  onImageSelected: (file: File) => void;
  isLoading: boolean;
}

const ImageSelector: React.FC<ImageSelectorProps> = ({ onImageSelected, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImageSelected(file);
  };

  return (
    <div className="w-full h-full">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
      <div 
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`w-full h-full flex flex-col items-center justify-center transition-all duration-500 cursor-pointer group bg-black/20 hover:bg-red-950/10 rounded-[3rem] ${isLoading ? 'opacity-30 cursor-not-allowed' : ''}`}
      >
        <div className="vampire-icon w-24 h-24 border border-white/5 bg-vampire-dark/60 flex items-center justify-center opacity-20 group-hover:opacity-100 group-hover:border-red-600/20 group-hover:text-red-600 transition-all rounded-full shadow-[inset_0_0_30px_rgba(0,0,0,1)] relative">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
        <div className="mt-8 text-center px-6">
          <h3 className="text-sm font-black text-white uppercase tracking-[0.4em] group-hover:text-red-600 transition-colors">Scanner de Amostra</h3>
          <p className="text-[9px] text-white/20 uppercase tracking-[0.2em] mt-2 font-mono">Clique ou Arraste o DNA Visual</p>
        </div>
      </div>
    </div>
  );
};

export default ImageSelector;
