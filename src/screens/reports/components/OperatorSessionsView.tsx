import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, User as UserIcon, MessageSquare, ChevronLeft, ChevronRight, Clock, Download } from 'lucide-react';
import { getOperatorSessionsService } from '../../../services/reports';
import { formatDateTime } from '../../../helpers';
import { exportCsv } from '../../../helpers/export';

type OperatorSessionsViewProps = {
  operators: any[];
  from?: string;
  to?: string;
  organizationId?: string;
  onViewTranscript: (sessionId: string) => void;
};

export default function OperatorSessionsView({ operators, from, to, organizationId, onViewTranscript }: OperatorSessionsViewProps) {
  const [selectedOperatorId, setSelectedOperatorId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const filteredOperators = operators.filter(op => 
    op.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    op.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sessionsQ = useQuery({
    queryKey: ['operator-sessions', selectedOperatorId, from, to, page, limit],
    queryFn: () => getOperatorSessionsService({
      organizationId: organizationId!,
      operatorId: selectedOperatorId!,
      from,
      to,
      page,
      limit
    }),
    enabled: !!selectedOperatorId && !!organizationId,
  });

  const selectedOperator = operators.find(op => op._id === selectedOperatorId);

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[700px]">
      {/* Operators Sidebar */}
      <div className="w-full lg:w-80 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
            <UserIcon size={16} className="text-indigo-500" />
            Operadores
          </h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              type="text" 
              placeholder="Buscar..." 
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {filteredOperators.map((op) => (
            <button
              key={op._id}
              onClick={() => {
                setSelectedOperatorId(op._id);
                setPage(1);
              }}
              className={`w-full text-left p-4 hover:bg-white dark:hover:bg-slate-800 transition-all border-b border-slate-100 dark:border-slate-800 relative group ${selectedOperatorId === op._id ? 'bg-white dark:bg-slate-800 shadow-sm' : ''}`}
            >
              {selectedOperatorId === op._id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600"></div>}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center font-bold text-xs">
                  {op.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs truncate text-slate-700 dark:text-slate-200">{op.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{op.email}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sessions Content */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col shadow-sm">
        {!selectedOperatorId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-50/30 dark:bg-slate-900/10">
            <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <MessageSquare size={24} className="opacity-20" />
            </div>
            <p className="font-bold text-sm">Selecione um operador</p>
            <p className="text-[11px] max-w-[200px] mt-1">Escolha um membro da equipe à esquerda para ver suas conversas.</p>
          </div>
        ) : (
          <>
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Conversas de {selectedOperator?.name}</h3>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest mt-0.5">Histórico de Atendimentos</p>
              </div>
              {sessionsQ.data?.data && (
                <button
                  onClick={() => {
                    const rows = sessionsQ.data.data.map((s: any) => ({
                      Identificador: s.identifier,
                      Canal: s.channel,
                      Status: s.status,
                      Data: formatDateTime(s.createdAt),
                      'Sessão ID': s.sessionId
                    }));
                    exportCsv(rows, `conversas_${selectedOperator?.name}.csv`);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:bg-slate-50"
                >
                  <Download size={14} />
                  Exportar CSV
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              {sessionsQ.isLoading ? (
                <div className="p-12 text-center animate-pulse text-indigo-600 font-medium text-xs">Carregando sessões...</div>
              ) : sessionsQ.data?.data.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-xs">Nenhuma conversa encontrada para este operador no período.</div>
              ) : (
                <table className="min-w-full text-sm">
                  <thead className="text-[10px] text-slate-400 uppercase tracking-widest font-black bg-slate-50 dark:bg-slate-900/80 sticky top-0">
                    <tr>
                      <th className="text-left px-6 py-4">Cliente</th>
                      <th className="text-left px-6 py-4">Status</th>
                      <th className="text-left px-6 py-4">Início</th>
                      <th className="text-right px-6 py-4">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {sessionsQ.data?.data.map((s: any) => (
                      <tr key={s._id} className="group hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-200">
                          <div className="flex flex-col">
                            <span>{s.identifier}</span>
                            <span className="text-[10px] font-normal text-slate-400 uppercase tracking-tighter">{s.channel}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${
                            s.status === 'CLOSED' ? 'bg-slate-100 text-slate-500' : 'bg-emerald-100 text-emerald-600'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[11px] text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <Clock size={12} className="opacity-50" />
                            {formatDateTime(s.createdAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => onViewTranscript(s.sessionId)}
                            className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white dark:bg-indigo-900/20 dark:text-indigo-400 px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-sm active:scale-95 border border-indigo-100 dark:border-indigo-800"
                          >
                            Visualizar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            {sessionsQ.data?.meta && sessionsQ.data.meta.totalPages > 1 && (
              <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center text-xs text-slate-500">
                <span className="font-bold uppercase tracking-tighter text-[10px]">Página {page} de {sessionsQ.data.meta.totalPages}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm disabled:opacity-30 hover:bg-slate-50 transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(sessionsQ.data.meta.totalPages, p + 1))}
                    disabled={page >= sessionsQ.data.meta.totalPages}
                    className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm disabled:opacity-30 hover:bg-slate-50 transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
