import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, User as UserIcon, LogIn, LogOut, Coffee, ArrowRightLeft, ChevronLeft, ChevronRight, Filter, Download } from 'lucide-react';
import { getActivityLogService } from '../../../services/reports';
import { formatDateTime } from '../../../helpers';
import { exportCsv } from '../../../helpers/export';

type ActivityLogViewProps = {
  operators: any[];
  from?: string;
  to?: string;
  organizationId?: string;
};

export default function ActivityLogView({ operators, from, to, organizationId }: ActivityLogViewProps) {
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const logQ = useQuery({
    queryKey: ['activity-log', selectedUserId, from, to, page, limit],
    queryFn: () => getActivityLogService({
      organizationId: organizationId!,
      userId: selectedUserId || undefined,
      from,
      to,
      page,
      limit
    }),
    enabled: !!organizationId,
  });

  const getActionIcon = (action: string, type: string) => {
    if (type === 'TRANSFER') return <ArrowRightLeft size={14} className="text-blue-500" />;
    
    switch (action) {
      case 'ONLINE': return <LogIn size={14} className="text-emerald-500" />;
      case 'OFFLINE': return <LogOut size={14} className="text-slate-400" />;
      case 'PAUSED': return <Coffee size={14} className="text-amber-500" />;
      default: return <Clock size={14} className="text-slate-400" />;
    }
  };

  const getActionLabel = (action: string, type: string) => {
    if (type === 'TRANSFER') return 'Transferência';
    
    switch (action) {
      case 'ONLINE': return 'Login / Disponível';
      case 'OFFLINE': return 'Logout / Offline';
      case 'PAUSED': return 'Pausa';
      default: return action;
    }
  };

  const formatDuration = (ms: number) => {
    if (!ms) return '—';
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor(ms / (1000 * 60 * 60));
    
    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
    
    return parts.join(' ');
  };

  return (
    <div className="space-y-6">
      <div className="p-5 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap gap-6 items-end">
        <div className="space-y-1.5 flex-1 min-w-[240px]">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
            <Filter size={10} />
            Filtrar por Operador
          </label>
          <select
            value={selectedUserId}
            onChange={e => {
              setSelectedUserId(e.target.value);
              setPage(1);
            }}
            className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
          >
            <option value="">Todos os Operadores</option>
            {operators.map(op => (
              <option key={op._id} value={op._id}>{op.name}</option>
            ))}
          </select>
        </div>

        {logQ.data?.data && (
          <button
            onClick={() => {
              const rows = logQ.data.data.map((log: any) => ({
                Data: formatDateTime(log.timestamp),
                Operador: log.userName,
                Email: log.userEmail,
                Evento: log.action,
                Tipo: log.type,
                'Duração (ms)': log.duration || 0,
                Motivo: log.reason || '',
                Destino: log.metadata?.targetName || ''
              }));
              exportCsv(rows, `log_atividades.csv`);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:bg-slate-50 mb-0.5"
          >
            <Download size={14} />
            Exportar CSV
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-[10px] text-slate-400 uppercase tracking-widest font-black bg-slate-50 dark:bg-slate-900/80">
              <tr>
                <th className="text-left px-6 py-4">Data/Hora</th>
                <th className="text-left px-6 py-4">Operador</th>
                <th className="text-left px-6 py-4">Evento</th>
                <th className="text-left px-6 py-4">Duração / Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {logQ.isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center animate-pulse text-indigo-600 font-medium text-xs">Carregando logs de atividade...</td>
                </tr>
              ) : logQ.data?.data.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-xs">Nenhum registro encontrado para este filtro.</td>
                </tr>
              ) : (
                logQ.data?.data.map((log: any, idx: number) => (
                  <tr key={idx} className="group hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 text-[11px] text-slate-500 font-medium tabular-nums">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500">
                          {log.userName?.charAt(0) || '?'}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-xs text-slate-700 dark:text-slate-200 truncate">{log.userName}</span>
                          <span className="text-[9px] text-slate-400 truncate">{log.userEmail}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg ${
                          log.type === 'TRANSFER' ? 'bg-blue-50 dark:bg-blue-900/20' : 
                          log.action === 'ONLINE' ? 'bg-emerald-50 dark:bg-emerald-900/20' :
                          log.action === 'PAUSED' ? 'bg-amber-50 dark:bg-amber-900/20' :
                          'bg-slate-50 dark:bg-slate-900'
                        }`}>
                          {getActionIcon(log.action, log.type)}
                        </div>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {getActionLabel(log.action, log.type)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {log.type === 'TRANSFER' ? (
                        <div className="text-[10px] text-slate-500">
                          Destino: <span className="font-bold text-blue-600 uppercase">{log.metadata?.targetName || 'Desconhecido'}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          {log.duration > 0 && (
                            <div className="text-[10px] text-slate-500">
                              Duração: <span className="font-bold text-slate-700 dark:text-slate-300">{formatDuration(log.duration)}</span>
                            </div>
                          )}
                          {log.reason && (
                            <div className="text-[9px] text-amber-600 font-bold uppercase tracking-tighter">
                              Motivo: {log.reason}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {logQ.data?.meta && logQ.data.meta.totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center text-xs text-slate-500">
            <span className="font-bold uppercase tracking-tighter text-[10px]">Página {page} de {logQ.data.meta.totalPages} ({logQ.data.meta.total} registros)</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm disabled:opacity-30 hover:bg-slate-50 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(logQ.data.meta.totalPages, p + 1))}
                disabled={page >= logQ.data.meta.totalPages}
                className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm disabled:opacity-30 hover:bg-slate-50 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
