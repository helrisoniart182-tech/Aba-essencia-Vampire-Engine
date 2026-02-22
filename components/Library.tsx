
import React, { useState, useMemo, useRef } from 'react';
// Fix: Added missing LibraryItem to imports
import { LibraryItem } from '../types';
import { exportLibrary, importLibrary, saveToLibrary } from '../services/storageService';

interface LibraryProps {
  items: LibraryItem[];
  onDeleteItem: (id: string) => void;
  onSelectItem: (item: LibraryItem) => void;
  onRefreshLibrary: () => void;
  onSetAsWallpaper?: (dataUrl: string) => void;
}

const Library: React.FC<LibraryProps> = ({ 
  items, onDeleteItem, onSelectItem, onRefreshLibrary, onSetAsWallpaper 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const individualImportRef = useRef<HTMLInputElement>(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return items;
    return items.filter(item => {
      const a = item.analysis;
      return (
        (a.title && a.title.toLowerCase().includes(query)) ||
        a.mainPrompt.toLowerCase().includes(query) || 
        a.mainPromptPT.toLowerCase().includes(query)
      );
    });
  }, [items, searchQuery]);

  const handleExportAll = async () => {
    try {
      const data = await exportLibrary();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `VAMPIRE_ENGINE_BACKUP_TOTAL_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) { console.error(err); }
  };

  const handleDownloadItem = (item: LibraryItem) => {
    const data = JSON.stringify(item, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VE_PROJETO_${item.analysis.title?.replace(/\s+/g, '_') || item.id.slice(0,8)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportIndividual = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const item: LibraryItem = JSON.parse(event.target?.result as string);
            if (item.id && item.analysis) {
                await saveToLibrary(item);
                onRefreshLibrary();
                alert("Projeto individual importado com sucesso.");
            }
        } catch (err) { alert("Arquivo corrompido ou inválido."); }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-12 animate-in fade-in">
      <div className="max-w-6xl mx-auto space-y-4">
        <h2 className="text-5xl font-display text-center">Arquivo de Matrizes</h2>
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-vampire-dark/50 p-4 border border-white/5 rounded-2xl">
          <div className="relative flex-grow w-full">
            <input
              type="text"
              placeholder="Pesquisar por título ou prompt..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-5 pr-4 py-3 bg-vampire-black border border-white/10 rounded-lg text-vampire-paper outline-none focus:border-vampire-red transition-all typewriter-text text-xs"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={handleExportAll} data-tooltip="Exporta todo o seu histórico de análises em um único arquivo." className="btn-grunge">Backup Total</button>
            <button onClick={() => individualImportRef.current?.click()} data-tooltip="Importa um arquivo de projeto individual (.json)." className="btn-grunge primary">Importar Item</button>
            <button onClick={() => fileInputRef.current?.click()} disabled={isProcessing} className="btn-grunge">Restaurar Tudo</button>
            
            <input type="file" ref={individualImportRef} onChange={handleImportIndividual} className="hidden" accept=".json" />
            <input type="file" ref={fileInputRef} onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setIsProcessing(true);
              const reader = new FileReader();
              reader.onload = async (event) => {
                try {
                  await importLibrary(event.target?.result as string);
                  onRefreshLibrary();
                } catch (err) { alert(err); }
                finally { setIsProcessing(false); }
              };
              reader.readAsText(file);
            }} accept=".json" className="hidden" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredItems.map((item) => {
          const mainImgUrl = item.generatedImageData ? `data:image/png;base64,${item.generatedImageData}` : `data:${item.mimeType};base64,${item.imageData}`;
          return (
            <div key={item.id} className="group relative bg-vampire-dark/60 border border-white/5 hover:border-vampire-red/50 transition-all flex flex-col shadow-lg rounded-2xl overflow-hidden">
              <div className="aspect-square relative overflow-hidden bg-black">
                <img src={mainImgUrl} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 opacity-70 group-hover:opacity-100" alt="Archive Entry" />
                <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                   <button onClick={() => onSetAsWallpaper?.(mainImgUrl)} className="p-2 bg-black/50 backdrop-blur-sm rounded-md text-cyan-400 hover:text-white border border-white/10" title="Definir como Papel de Parede">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                   </button>
                   <button onClick={() => handleDownloadItem(item)} className="p-2 bg-black/50 backdrop-blur-sm rounded-md text-white/70 hover:text-white border border-white/10" title="Exportar este Projeto">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                   </button>
                   <button onClick={() => onDeleteItem(item.id)} className="p-2 bg-red-950/50 backdrop-blur-sm rounded-md text-red-400 hover:text-white border border-red-500/20" title="Excluir">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3" /></svg>
                   </button>
                </div>
              </div>

              <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-sm font-bold truncate text-vampire-paper/90" title={item.analysis.title}>{item.analysis.title || 'Matriz Sem Título'}</h3>
                <p className="text-xs text-vampire-paper/40 line-clamp-2 font-mono mt-1">"{item.analysis.mainPromptPT}"</p>
                <button onClick={() => onSelectItem(item)} className="mt-4 btn-grunge primary w-full !text-[10px] !py-3">Restaurar para Edição</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Library;
