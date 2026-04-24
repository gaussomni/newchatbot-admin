import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

const BASE_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:5001/admin';

type TraceabilityViewProps = {
  flowId: string;
  from?: string;
  to?: string;
  status?: 'ACTIVE' | 'CLOSED' | 'BOT' | 'ALL';

};

export default function TraceabilityView({ flowId, from, to, status }: TraceabilityViewProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const token = Cookies.get('token-http-request');
  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  async function apiFetch(url: string) {
    const res = await fetch(url, { method: 'GET', headers: authHeaders });
    if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
    return res.json();
  }

  const dropoffQ = useQuery({
    queryKey: ['dropoff', flowId, from, to, status],
    queryFn: () => {
      const p = new URLSearchParams({ flowId });
      if (from) p.set('from', from);
      if (to) p.set('to', to);
      if (status) p.set('status', status);
      return apiFetch(`${BASE_URL}/reports/flow-dropoff?${p}`);
    },
    enabled: !!flowId,
  });

  const transcriptQ = useQuery({
    queryKey: ['transcript', selectedSessionId],
    queryFn: () => apiFetch(`${BASE_URL}/reports/session-messages/${selectedSessionId}`),
    enabled: !!selectedSessionId,
  });

  if (!flowId) return <div className="p-8 text-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">Selecione ou informe o ID do fluxo acima para carregar os dados de rastreabilidade.</div>;

  if (dropoffQ.isLoading) return <div className="p-8 text-center animate-pulse text-blue-600 font-medium">Carregando estatísticas de abandono...</div>;
  if (dropoffQ.error) return <div className="p-8 text-center text-rose-500 bg-rose-50 dark:bg-rose-900/20 rounded-xl">Erro ao carregar dados de rastreabilidade. Verifique sua conexão e tente novamente.</div>;

  const data = dropoffQ.data?.data || [];
  const selectedNodeData = data.find((d: any) => d.nodeId === selectedNode);

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[600px]">
      {/* Nodes List */}
      <div className="w-full lg:w-1/3 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            Nós que contém conversas
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {data.map((item: any) => (
            <button
              key={item.nodeId}
              onClick={() => setSelectedNode(item.nodeId)}
              className={`w-full text-left p-5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all border-b border-slate-100 dark:border-slate-800 relative group ${selectedNode === item.nodeId
                ? 'bg-blue-50 dark:bg-blue-900/30'
                : ''
                }`}
            >
              {selectedNode === item.nodeId && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.5)]"></div>}
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <div className={`font-bold text-sm truncate ${selectedNode === item.nodeId ? 'text-blue-700 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                    {item.nodeName}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">{item.nodeId}</div>
                </div>
                <div className="ml-3 text-right">
                  <div className={`text-lg font-black ${selectedNode === item.nodeId ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-500'}`}>
                    {item.count}
                  </div>
                  <div className="text-[9px] uppercase font-bold text-slate-400">Usuários</div>
                </div>
              </div>
            </button>
          ))}
          {data.length === 0 && (
            <div className="p-12 text-center">
              <div className="text-3xl mb-2">🎉</div>
              <p className="text-slate-400 text-sm">Nenhum abandono registrado! Seu fluxo parece estar convertendo perfeitamente.</p>
            </div>
          )}
        </div>
      </div>

      {/* Sessions Detail */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col shadow-sm">
        {selectedNode ? (
          <>
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100">Conversas</h3>
                <p className="text-xs text-slate-500 font-medium">Nó: <span className="text-blue-600">{selectedNodeData?.nodeName}</span></p>
              </div>
              <span className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight">Visto Recentemente</span>
            </div>
            <div className="flex-1 overflow-y-auto p-0">
              <table className="min-w-full text-sm">
                <thead className="text-[10px] text-slate-400 uppercase tracking-widest font-black bg-slate-50 dark:bg-slate-900/80 sticky top-0">
                  <tr>
                    <th className="text-left px-6 py-3 font-black">Cliente / Identificador</th>
                    <th className="text-left px-6 py-3 font-black">Status</th>
                    <th className="text-left px-6 py-3 font-black">ID da Sessão</th>
                    <th className="text-right px-6 py-3 font-black">Ação</th>

                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {selectedNodeData?.sessions.map((s: any) => (
                    <tr key={s.sessionId} className="group hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">{s.identifier}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${s.status === 'CLOSED'
                          ? 'bg-slate-100 text-slate-500'
                          : (s.status === 'HUMAN' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600')
                          }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-400">{s.sessionId}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedSessionId(s.sessionId)}
                          className="bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white dark:bg-blue-900/20 dark:text-blue-400 px-3 py-1.5 rounded-lg font-bold text-xs transition-all shadow-sm active:scale-95"
                        >
                          Ver Transcrição
                        </button>
                      </td>
                    </tr>

                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path></svg>
            </div>
            <p className="font-bold">Selecione um ponto de abandono</p>
            <p className="text-[11px] max-w-[200px] mt-1">Escolha um nó à esquerda para analisar as sessões individuais.</p>
          </div>
        )}
      </div>

      {/* Transcript Modal */}
      {selectedSessionId && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedSessionId(null)} />
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl h-full max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200 relative z-10">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                </div>
                <div>
                  <h3 className="font-black text-slate-800 dark:text-slate-100">Análise de Transcrição</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-slate-400 font-mono tracking-tight">{selectedSessionId}</span>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <span className={`text-[10px] font-bold uppercase ${transcriptQ.data?.status === 'CLOSED' ? 'text-slate-500' : 'text-emerald-600'}`}>
                      {transcriptQ.data?.status === 'CLOSED' ? 'Sessão Encerrada' : 'Sessão Ativa'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedSessionId(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
                title="Fechar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 dark:bg-slate-950/40 custom-scrollbar">
              {transcriptQ.isLoading ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                  <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs font-bold uppercase tracking-widest">Recuperando histórico...</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {transcriptQ.data?.messages.map((m: any, i: number) => {
                    const isUser = m.direction === 'IN';
                    const isOperator = m.direction === 'OUT' && (m.metadata?.operatorId || (m.metadata?.internalFrom === 'operator'));
                    const isBot = m.direction === 'OUT' && !isOperator;

                    const senderLabel = isUser ? 'Usuário' : (isOperator ? 'Operador' : 'Bot');
                    const messageText = isUser || isOperator ? (m.content.text || m.content.content) : (m.content.content || m.content.text);

                    return (
                      <div key={i} className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}>
                        <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${isUser
                          ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700'
                          : (isOperator ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-blue-600 text-white rounded-tr-none')
                          }`}>
                          <div className={`text-[9px] font-black uppercase tracking-widest mb-1 ${isUser ? 'text-slate-400' : (isOperator ? 'text-indigo-100/70' : 'text-blue-100/70')}`}>
                            {senderLabel}
                          </div>
                          <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                            {messageText}
                            {m.content?.type === 'menu' && (
                              <div className="flex flex-col gap-2 mt-2">
                                {(m.content.options || []).map((option: any, i: number) => (
                                  <div key={i} className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">{i + 1}</div>
                                    <span className="text-sm">{option}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mt-1 px-1 text-[9px] font-medium text-slate-400">
                          {new Date(m.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    );
                  })}

                  {transcriptQ.data?.messages.length === 0 && (
                    <div className="text-center p-12 text-slate-400 italic text-sm">
                      Nenhuma mensagem encontrada nesta sessão.
                    </div>
                  )}

                  {/* Variables Preview (Bonus for Traceability - DEV ONLY) */}
                  {import.meta.env.DEV && (
                    <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-1 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                        </div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Variáveis de Contexto (DEV ONLY)</h4>
                      </div>
                      <pre className="p-4 bg-slate-900 text-emerald-500 rounded-xl text-[11px] font-mono overflow-x-auto border border-slate-800 shadow-inner">
                        {JSON.stringify(transcriptQ.data?.variables || {}, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 text-center">
              <p className="text-[10px] text-slate-400 font-medium italic">Esta é a visualização estática do histórico para fins de auditoria e estratégia.</p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
