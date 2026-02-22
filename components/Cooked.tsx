
import React, { useState, useRef } from 'react';
import { cookPrompt, analyzeImageForPrompt, getRandomScannerIdeas, brainstormIdeas } from '../services/geminiService';

const Cooked: React.FC = () => {
  const [rawIdea, setRawIdea] = useState('');
  const [audience, setAudience] = useState('Geral');
  const [tone, setTone] = useState('Neutro');
  const [format, setFormat] = useState('Texto corrido');
  const [constraints, setConstraints] = useState('');
  const [cookedResult, setCookedResult] = useState('');
  const [negativeResult, setNegativeResult] = useState('');
  const [perchanceResult, setPerchanceResult] = useState('');
  const [isForensic, setIsForensic] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRandomizing, setIsRandomizing] = useState(false);
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [rawImage, setRawImage] = useState<{ preview: string; base64: string; mimeType: string } | null>(null);
  const [randomIdeas, setRandomIdeas] = useState<string[]>([]);
  const [sources, setSources] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzing(true);
    setRawIdea('Analisando imagem...');
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64 = (reader.result as string).split(',')[1];
        setRawImage({ preview: reader.result as string, base64, mimeType: file.type });
        const description = await analyzeImageForPrompt(base64, file.type);
        setRawIdea(description);
        setRandomIdeas([]);
      } catch (error) {
        alert("Falha ao analisar a imagem.");
        setRawIdea('');
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRandomize = async () => {
    if (!rawIdea.trim() || isRandomizing) return;
    setIsRandomizing(true);
    try {
      const ideas = await getRandomScannerIdeas(rawIdea);
      setRandomIdeas(ideas);
    } catch (e) {
      alert("Não foi possível gerar novas ideias.");
    } finally {
      setIsRandomizing(false);
    }
  };
  
  const handleBrainstorm = async () => {
    if (!rawIdea.trim() || isBrainstorming) return;
    setIsBrainstorming(true);
    setSources([]);
    try {
      const result = await brainstormIdeas(rawIdea, audience, tone, format, constraints);
      setRandomIdeas(result.ideas);
      setSources(result.sources);
    } catch (e) {
      alert("Não foi possível gerar novas ideias contextuais.");
    } finally {
      setIsBrainstorming(false);
    }
  };

  const handleCook = async () => {
    if (!rawIdea.trim()) return;
    setIsLoading(true);
    setCookedResult('');
    setNegativeResult('');
    setPerchanceResult('');
    try {
      const result = await cookPrompt(
        rawIdea, 
        audience, 
        tone, 
        format, 
        constraints, 
        isForensic,
        rawImage?.base64,
        rawImage?.mimeType
      );
      setCookedResult(result.cooked);
      setNegativeResult(result.negative);
      setPerchanceResult(result.perchance);
    } catch (e) {
      alert("Falha no processo de cozimento. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="text-center space-y-4">
        <h2 className="text-6xl font-display uppercase tracking-tighter" data-tooltip="Cozinha de Essências: Laboratório avançado para refinar ideias brutas em prompts técnicos e artísticos de alta precisão.">Cozinha de <span className="text-vampire-red">Essências</span></h2>
        <p className="typewriter-text text-[10px] opacity-40 uppercase tracking-[0.4em]">Laboratório de Refinamento de Ideias // Grounding Ativo</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Lado Esquerdo: Ingredientes */}
        <div className="space-y-8 bg-black/40 p-10 rounded-[3rem] border border-white/5 shadow-2xl">
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black uppercase opacity-30 tracking-widest" data-tooltip="Ingrediente Bruto: A base da sua ideia. Pode ser um texto simples ou extraído de uma imagem.">
                Ingrediente Bruto (Sua Ideia)
              </label>
              <div className="flex gap-2">
                <button 
                  onClick={handleBrainstorm} 
                  disabled={isBrainstorming || !rawIdea.trim()} 
                  data-tooltip="Neural Search: Realiza uma pesquisa profunda na rede para encontrar referências e expandir sua ideia com dados reais."
                  className="text-[10px] font-black text-cyan-400 bg-cyan-950/20 border border-cyan-500/30 px-4 py-1 rounded-lg hover:bg-cyan-500 hover:text-white transition-all disabled:opacity-30"
                >
                  {isBrainstorming ? '...' : 'Neural Search 🔍'}
                </button>
                <button 
                  onClick={handleRandomize} 
                  disabled={isRandomizing || !rawIdea.trim()} 
                  data-tooltip="Randomize: Gera variações aleatórias e criativas baseadas no seu ingrediente bruto."
                  className="text-[10px] font-black text-white bg-red-600/10 border border-red-600/30 px-4 py-1 rounded-lg hover:bg-red-600 transition-all disabled:opacity-30"
                >
                  {isRandomizing ? '...' : 'RANDOMIZE 🎲'}
                </button>
              </div>
            </div>

            {sources.length > 0 && (
              <div className="flex flex-wrap gap-2 p-3 bg-cyan-950/10 border border-cyan-500/20 rounded-xl animate-in slide-in-from-top-2">
                <span className="text-[8px] font-black uppercase text-cyan-400 block w-full mb-1">Fontes de Pesquisa:</span>
                {sources.map((s, i) => (
                  <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="text-[8px] text-cyan-300 hover:text-white truncate max-w-[150px]" data-tooltip={`Fonte: ${s.title}`}>
                    🔗 {s.title}
                  </a>
                ))}
              </div>
            )}

            {randomIdeas.length > 0 && (
              <div className="flex flex-wrap gap-2 animate-in slide-in-from-top-2 p-1">
                {randomIdeas.map((idea, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setRawIdea(idea)} 
                    data-tooltip="Injetar esta ideia no caldeirão."
                    className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[9px] text-white/60 font-bold uppercase hover:bg-white hover:text-black transition-all"
                  >
                    ↳ {idea}
                  </button>
                ))}
              </div>
            )}
            
            {rawImage ? (
              <div className="relative group">
                <img src={rawImage.preview} className="rounded-2xl w-full border-2 border-vampire-red/30 shadow-lg" alt="Preview"/>
                <button 
                  onClick={() => { setRawImage(null); setRawIdea(''); setRandomIdeas([]); setSources([]); }} 
                  data-tooltip="Expurgar Amostra: Remove a imagem e limpa o laboratório."
                  className="absolute top-3 right-3 p-2 bg-black/50 backdrop-blur-sm rounded-md text-red-400 hover:text-white border border-red-500/20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => fileInputRef.current?.click()} 
                data-tooltip="Análise Forense: Carregue uma imagem para que a IA extraia sua essência técnica automaticamente."
                className="w-full p-6 text-center border-2 border-dashed border-white/10 rounded-2xl bg-black/20 hover:border-vampire-red/50 transition-all"
              >
                <span className="text-sm font-bold text-white uppercase tracking-wider">Carregar Imagem para Análise</span>
                <span className="block typewriter-text text-[9px] text-white opacity-40 uppercase tracking-widest mt-1">Opcional</span>
              </button>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            
            <textarea
              value={rawIdea}
              onChange={(e) => setRawIdea(e.target.value)}
              data-tooltip="Área de Edição: Refine manualmente sua ideia ou observe a análise da IA ser injetada aqui."
              placeholder="Descreva sua ideia ou carregue uma imagem para análise automática..."
              className="w-full h-48 bg-black/60 border border-white/10 p-6 text-lg text-white outline-none focus:border-vampire-red/40 rounded-2xl resize-none leading-relaxed transition-all shadow-inner"
              disabled={isAnalyzing}
            />
          </div>

          <div className="space-y-4">
             <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black uppercase opacity-30 tracking-widest block" data-tooltip="Temperos: Ajustes finos que definem o público, o tom e a fidelidade da manifestação final.">
                  Temperos (Refinamento)
                </label>
                <div className="flex items-center gap-2" data-tooltip="100% Fiel: Ativa o Scanner Forense. A IA analisará cada pixel para garantir uma reprodução exata em ferramentas externas.">
                    <input 
                      type="checkbox" 
                      id="forensic-opt" 
                      checked={isForensic} 
                      onChange={() => setIsForensic(!isForensic)} 
                      className="accent-vampire-red h-3 w-3 cursor-pointer" 
                    />
                    <label htmlFor="forensic-opt" className="text-[9px] font-black uppercase text-vampire-red cursor-pointer">100% Fiel</label>
                </div>
             </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select 
                  value={audience} 
                  onChange={e => setAudience(e.target.value)} 
                  data-tooltip="Público-Alvo: Adapta a linguagem e o detalhamento do prompt para o perfil selecionado."
                  className="w-full bg-vampire-black border border-vampire-dark text-[10px] p-3 text-vampire-paper outline-none focus:border-vampire-red rounded-xl appearance-none cursor-pointer"
                >
                    <option>Geral</option>
                    <option>Crianças</option>
                    <option>Adolescentes</option>
                    <option>Adultos</option>
                    <option>Especialistas Técnicos</option>
                </select>
                <select 
                  value={tone} 
                  onChange={e => setTone(e.target.value)} 
                  data-tooltip="Tom da Mensagem: Define a atmosfera emocional e o estilo de escrita do resultado."
                  className="w-full bg-vampire-black border border-vampire-dark text-[10px] p-3 text-vampire-paper outline-none focus:border-vampire-red rounded-xl appearance-none cursor-pointer"
                >
                    <option>Neutro</option>
                    <option>Formal</option>
                    <option>Cômico</option>
                    <option>Épico</option>
                    <option>Assustador</option>
                    <option>Científico</option>
                </select>
            </div>
            <select 
              value={format} 
              onChange={e => setFormat(e.target.value)} 
              data-tooltip="Formato de Saída: Determina a estrutura final do texto gerado."
              className="w-full bg-vampire-black border border-vampire-dark text-[10px] p-3 text-vampire-paper outline-none focus:border-vampire-red rounded-xl appearance-none cursor-pointer"
            >
                <option>Texto corrido</option>
                <option>Roteiro de Cinema</option>
                <option>Poema</option>
                <option>Código Python</option>
                <option>Prompt para IA de Imagem</option>
                <option>Receita de Culinária</option>
            </select>
          </div>

           <div className="space-y-4">
            <label className="text-[10px] font-black uppercase opacity-30 tracking-widest block px-1" data-tooltip="Restrições: Imponha limites absolutos à IA (ex: contagem de palavras, proibição de termos).">
              Restrições (Opcional)
            </label>
            <input
              type="text"
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="Ex: máximo de 100 palavras, não usar a letra 'a'..."
              className="w-full bg-vampire-black border border-vampire-dark text-[10px] p-3 text-vampire-paper outline-none focus:border-vampire-red rounded-xl"
            />
          </div>

          <button 
            onClick={handleCook} 
            disabled={isLoading || !rawIdea.trim() || isAnalyzing} 
            data-tooltip="Cozinhar Ideia: Inicia o processo de refinamento alquímico para gerar os prompts finais."
            className={`w-full py-6 font-black uppercase tracking-[0.5em] text-sm rounded-2xl transition-all mt-6 ${isLoading || isAnalyzing ? 'bg-white/10 opacity-30 cursor-not-allowed' : 'bg-vampire-red hover:brightness-110 shadow-xl'}`}
          >
            {isLoading ? 'COZINHANDO...' : isAnalyzing ? 'ANALISANDO...' : 'COZINHAR IDEIA'}
          </button>
        </div>

        {/* Lado Direito: Resultado */}
        <div className="space-y-6">
          {/* Prato Final */}
          <div className="relative bg-black/60 p-8 rounded-[3rem] border border-vampire-red/20 flex flex-col shadow-inner">
              <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                <h3 className="text-[10px] font-black uppercase text-vampire-red tracking-widest" data-tooltip="Prato Final: O prompt refinado e pronto para uso conforme suas configurações.">Prato Final</h3>
                <button onClick={() => copyToClipboard(cookedResult)} className="text-[9px] font-black uppercase text-white/40 hover:text-white transition-colors" data-tooltip="Copiar prompt principal.">[ Copiar Resultado ]</button>
              </div>
              
              <div className="relative">
                  <textarea
                      value={cookedResult}
                      readOnly
                      placeholder="O resultado do seu experimento alquímico aparecerá aqui..."
                      className="w-full h-48 bg-transparent text-white/70 leading-relaxed resize-none outline-none font-mono text-sm"
                  />
                  {isLoading && (
                      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-10 rounded-2xl">
                          <div className="w-12 h-12 border-2 border-vampire-red/20 border-t-vampire-red rounded-full animate-spin"></div>
                          <p className="text-xs font-black uppercase tracking-[0.4em] text-vampire-red animate-pulse">Refinando...</p>
                      </div>
                  )}
              </div>
          </div>

          {/* Prompt Negativo */}
          <div className="relative bg-black/60 p-8 rounded-[3rem] border border-white/5 flex flex-col shadow-inner">
              <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                <h3 className="text-[10px] font-black uppercase text-white/40 tracking-widest" data-tooltip="Prompt Negativo: Termos que devem ser evitados para garantir a qualidade da imagem em ferramentas externas.">Prompt Negativo</h3>
                <button onClick={() => copyToClipboard(negativeResult)} className="text-[9px] font-black uppercase text-white/20 hover:text-white transition-colors" data-tooltip="Copiar prompt negativo.">[ Copiar Negativo ]</button>
              </div>
              <textarea
                  value={negativeResult}
                  readOnly
                  placeholder="Negativos gerados..."
                  className="w-full h-24 bg-transparent text-white/40 leading-relaxed resize-none outline-none font-mono text-xs"
              />
          </div>

          {/* Prompt Perchance */}
          <div className="relative bg-black/60 p-8 rounded-[3rem] border border-cyan-500/20 flex flex-col shadow-inner">
              <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                <h3 className="text-[10px] font-black uppercase text-cyan-400 tracking-widest" data-tooltip="Prompt Perchance: Versão otimizada especificamente para o motor do Perchance.org, usando pesos e sintaxe compatível.">Prompt Perchance</h3>
                <button onClick={() => copyToClipboard(perchanceResult)} className="text-[9px] font-black uppercase text-cyan-400/40 hover:text-cyan-400 transition-colors" data-tooltip="Copiar prompt Perchance.">[ Copiar Perchance ]</button>
              </div>
              <textarea
                  value={perchanceResult}
                  readOnly
                  placeholder="Otimizado para Perchance..."
                  className="w-full h-24 bg-transparent text-cyan-400/60 leading-relaxed resize-none outline-none font-mono text-xs"
              />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cooked;
