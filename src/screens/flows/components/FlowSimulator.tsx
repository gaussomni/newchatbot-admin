import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  User, 
  Trash2, 
  Play,
  Database
} from 'lucide-react';
import { simulateFlowService } from '../../../services/flows/flows.service';

interface Message {
  id: string;
  type: 'user' | 'bot';
  text?: string;
  options?: any[];
  scale?: number[];
  responses?: any[];
}

interface FlowSimulatorProps {
  isOpen: boolean;
  onClose: () => void;
  flowId: string;
  nodes: any;
  edges: any[];
}

export const FlowSimulator: React.FC<FlowSimulatorProps> = ({
  isOpen,
  onClose,
  flowId,
  nodes,
  edges,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [variables, setVariables] = useState<Record<string, any>>({});
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showVariables] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      startSimulation();
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startSimulation = async () => {
    setLoading(true);
    setMessages([]);
    setVariables({});
    setCurrentNodeId(null);

    try {
      const response = await simulateFlowService({
        flowId,
        currentNodeId: null,
        userInput: null,
        sessionVariables: {},
        flowSnapshot: { nodes, edges },
      });

      processResponse(response);
    } catch (error) {
      console.error('Failed to start simulation', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() && !text) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: messageText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await simulateFlowService({
        flowId,
        currentNodeId,
        userInput: messageText,
        sessionVariables: variables,
        flowSnapshot: { nodes, edges },
      });

      processResponse(response);
    } catch (error) {
      console.error('Simulation error', error);
    } finally {
      setLoading(false);
    }
  };

  const processResponse = (response: any) => {
    const { nextNodeId, outputs, updatedVariables } = response;

    const botMessages: Message[] = outputs.map((out: any, idx: number) => ({
      id: `bot-${Date.now()}-${idx}`,
      type: 'bot',
      text: out.type === 'text' ? out.content : undefined,
      options: out.type === 'menu' ? out.options : undefined,
      scale: out.type === 'survey' ? out.scale : undefined,
      responses: outputs,
    }));

    setMessages((prev) => [...prev, ...botMessages]);
    setVariables(updatedVariables || {});
    setCurrentNodeId(nextNodeId);
  };

  const handleOptionClick = (option: any) => {
    const text = typeof option === 'string' ? option : (option.label || option.text || JSON.stringify(option));
    sendMessage(text);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Simulator Panel */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 shadow-2xl flex flex-col h-full border-l dark:border-slate-800 animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-4 border-b dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Play size={20} fill="currentColor" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                Simulador de Fluxo
                <span className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 font-bold uppercase tracking-wider">Modo Sandboxed</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Testando alterações em tempo real</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={startSimulation}
              className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-400 transition-colors"
              title="Reiniciar Simulação"
            >
              <Trash2 size={18} />
            </button>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-400 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/50"
            >
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      msg.type === 'user' 
                        ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300' 
                        : 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
                    }`}>
                      {msg.type === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    
                    <div className="space-y-2">
                      {msg.text && (
                        <div className={`p-3 rounded-2xl shadow-sm border ${
                          msg.type === 'user' 
                            ? 'bg-blue-600 border-blue-500 text-white rounded-tr-none' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-none'
                        }`}>
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                      )}

                      {msg.options && (
                        <div className="flex flex-wrap gap-2">
                          {msg.options.map((opt, i) => (
                            <button
                              key={i}
                              onClick={() => handleOptionClick(opt)}
                              className="px-4 py-2 rounded-full border border-blue-500 bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 text-sm font-medium hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors shadow-sm"
                            >
                              {typeof opt === 'string' ? opt : (opt.label || opt.text)}
                            </button>
                          ))}
                        </div>
                      )}

                      {msg.scale && (
                        <div className="flex gap-2">
                          {msg.scale.map((val) => (
                            <button
                              key={val}
                              onClick={() => sendMessage(val.toString())}
                              className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-bold hover:border-blue-500 hover:text-blue-500 transition-all shadow-sm"
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <Bot size={16} />
                    </div>
                    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t dark:border-slate-800 bg-white dark:bg-slate-900">
              <form 
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all"
              >
                <input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Digite sua resposta..."
                  className="flex-1 bg-transparent border-none outline-none px-3 py-2 text-slate-800 dark:text-slate-100 text-sm"
                />
                <button 
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2.5 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>

          {/* Variables Inspector Side panel */}
          <div className={`${showVariables ? 'w-64' : 'w-0'} border-l dark:border-slate-800 overflow-hidden transition-all duration-300 bg-white dark:bg-slate-900 flex flex-col`}>
             <div className="p-4 border-b dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 shrink-0">
               <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-2">
                 <Database size={14} />
                 Sessão
               </h4>
             </div>
             <div className="flex-1 overflow-y-auto p-4">
               {Object.keys(variables).length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                   <Database size={32} className="mb-2" />
                   <p className="text-[10px] uppercase font-bold tracking-wider">Aguardando dados</p>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {Object.entries(variables).map(([key, val]) => (
                     <div key={key} className="space-y-1">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{key}</div>
                        <div className="bg-slate-100 dark:bg-slate-800/80 p-2 rounded border border-slate-200 dark:border-slate-700 font-mono text-xs break-all text-slate-700 dark:text-slate-300">
                          {typeof val === 'object' ? JSON.stringify(val, null, 1) : String(val)}
                        </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
