
import React, { useState, useEffect, useRef } from 'react';
// Fix: Use standard import instead of import type
import { Chat, GenerateContentResponse } from '@google/genai';
// Fix: Ensure initializeChat is imported
import { initializeChat } from '../services/geminiService';

interface Source {
  title: string;
  url: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
  sources?: Source[];
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && !chat) {
      // Fix: initializeChat now returns a properly configured Chat instance
      setChat(initializeChat());
      setMessages([{ role: 'model', text: 'ARQUITETO online. Protocolos de busca da web ativados. Como posso otimizar seus parâmetros criativos hoje?' }]);
    }
  }, [isOpen, chat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !chat || isLoading) return;

    const userMessage = { role: 'user' as const, text: inputValue };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Fix: Access response.text directly (property, not method)
      const response: GenerateContentResponse = await chat.sendMessage({ message: userMessage.text });
      
      // Extração de metadados de grounding (Google Search)
      const sources: Source[] = [];
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
          if (chunk.web) {
            sources.push({
              title: chunk.web.title || 'Referência Externa',
              url: chunk.web.uri
            });
          }
        });
      }

      // Remover duplicatas de URLs
      const uniqueSources = Array.from(new Map(sources.map(s => [s.url, s])).values());

      const modelMessage: Message = { 
        role: 'model' as const, 
        text: response.text || 'O núcleo não retornou dados textuais.',
        sources: uniqueSources.length > 0 ? uniqueSources : undefined
      };
      
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = { role: 'model' as const, text: 'Erro de comunicação com o núcleo... Sincronização de busca falhou.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-8 right-8 w-16 h-16 bg-vampire-red text-white rounded-full flex items-center justify-center shadow-2xl shadow-vampire-red/20 hover:brightness-110 transition-all z-[120] ${isOpen ? 'rotate-90 scale-90' : 'rotate-0 scale-100'}`}
        aria-label="Abrir assistente IA"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isOpen ? "M6 18L18 6M6 6l12 12" : "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"} />
        </svg>
      </button>

      {isOpen && (
        <div className="fixed bottom-28 right-8 w-full max-w-md bg-vampire-dark/80 backdrop-blur-2xl border border-vampire-red/20 rounded-3xl shadow-2xl z-[115] flex flex-col h-[60vh] animate-in fade-in slide-in-from-bottom-4 duration-300">
          <header className="flex items-center justify-between p-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-vampire-red rounded-full animate-pulse shadow-[0_0_10px_#990f02]"></div>
              <h3 className="text-sm font-black uppercase tracking-widest text-vampire-red">Console do Arquiteto</h3>
              <span className="text-[7px] bg-cyan-900/50 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/20 font-bold tracking-tighter">SEARCH_GROUNDING_ON</span>
            </div>
          </header>

          <div className="flex-grow p-4 space-y-4 overflow-y-auto">
            {messages.map((msg, index) => (
              <div key={index} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  {msg.role === 'model' && <div className="w-6 h-6 rounded-full bg-vampire-red/20 flex items-center justify-center text-[9px] font-black text-vampire-red shrink-0">A</div>}
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed typewriter-text ${msg.role === 'user' ? 'bg-vampire-red/80 text-white rounded-br-none' : 'bg-black/40 text-white/80 rounded-bl-none'}`}>
                    {msg.text}
                    
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-cyan-400/60 block">Fontes da Matriz:</span>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((source, sIdx) => (
                            <a 
                              key={sIdx} 
                              href={source.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-[9px] bg-cyan-950/30 border border-cyan-500/20 px-2 py-1 rounded hover:bg-cyan-500 hover:text-white transition-all max-w-full truncate block"
                              title={source.title}
                            >
                              🔗 {source.title}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-vampire-red/20 flex items-center justify-center text-[9px] font-black text-vampire-red shrink-0">A</div>
                <div className="p-3 rounded-2xl bg-black/40">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-vampire-red/50 rounded-full animate-pulse"></span>
                    <span className="w-2 h-2 bg-vampire-red/50 rounded-full animate-pulse delay-150"></span>
                    <span className="w-2 h-2 bg-vampire-red/50 rounded-full animate-pulse delay-300"></span>
                  </div>
                  <span className="text-[7px] font-black uppercase text-vampire-red/40 mt-1 block tracking-widest">Consultando Teia Mundial...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-2 bg-black/60 p-1 border border-vampire-dark rounded-xl">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                placeholder="Pergunte sobre tendências, artistas ou tecnologia..."
                className="flex-grow bg-transparent px-3 py-2 text-sm text-white outline-none resize-none typewriter-text"
                rows={1}
              />
              <button onClick={handleSendMessage} disabled={isLoading} className="px-4 py-2 bg-vampire-red text-white rounded-lg text-xs font-black uppercase hover:brightness-110 disabled:opacity-30 transition-all">
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
