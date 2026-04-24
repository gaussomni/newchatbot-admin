import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import {
  History,
  ArrowLeft,
  Eye,
  Calendar,
  Activity,
  User,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

type AuditLog = {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  organizationId: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  payload: any;
  metadata: {
    ip?: string;
    userAgent?: string;
    method?: string;
    url?: string;
    status: string;
  };
  createdAt: string;
};

const BASE_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:5001/admin';

export default function AuditLogsScreen() {
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const token = Cookies.get('token-http-request');
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  const { data, isLoading } = useQuery<{ logs: AuditLog[], total: number }>({
    queryKey: ['audit-logs', page],
    queryFn: async () => {
      const res = await fetch(`${BASE_URL}/audit-logs?page=${page}&limit=20`, {
        headers: authHeaders,
      });
      if (!res.ok) throw new Error('Failed to fetch audit logs');
      return res.json();
    }
  });

  const logs = data?.logs || [];
  const totalPages = Math.ceil((data?.total || 0) / 20);

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-10 relative">
      {/* Ambient background decoration */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-50/20 blur-[100px] rounded-full -z-10" />

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
                <ShieldCheck size={24} />
             </div>
             <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                Logs de Auditoria
             </h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Rastreamento de todas as ações de usuários e do sistema.</p>
        </div>
        
        <div className="flex items-center gap-3 px-6 py-3 bg-white/40 backdrop-blur-md rounded-2xl border border-slate-100 shadow-sm text-xs font-bold text-slate-500">
           <Activity size={16} className="text-emerald-500 animate-pulse" />
           Sessão Ativa: {dateFormatter.format(new Date())}
        </div>
      </header>

      <div className="glass-card overflow-hidden animate-in fade-in zoom-in-95 duration-500 border-white/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-[0.15em]">
                <th className="px-8 py-5">Data e Hora</th>
                <th className="px-8 py-5">Identidade</th>
                <th className="px-8 py-5">Ação Executada</th>
                <th className="px-8 py-5">Recurso Afetado</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Análise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-8 py-4"><div className="h-10 bg-slate-50 rounded-xl" /></td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="px-8 py-20 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">Nenhum log disponível</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/50 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-400">
                           <Calendar size={14} />
                        </div>
                        <span className="text-sm font-bold text-slate-600">
                          {dateFormatter.format(new Date(log.createdAt))}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-white flex items-center justify-center text-indigo-600 font-black text-xs border border-slate-100">
                          {log.userId?.name?.charAt(0) || <User size={14} />}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-slate-800 leading-tight tracking-tight">{log.userId?.name || 'Sistema'}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{log.userId?.email || 'Ação Automatizada'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                        log.action.startsWith('POST') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        log.action.startsWith('DELETE') ? 'bg-rose-50 text-rose-600 border-rose-100' :
                        'bg-indigo-50 text-indigo-600 border-indigo-100'
                      }`}>
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-slate-700 font-bold tracking-tight">{log.resourceType}</span>
                        {log.resourceId && (
                          <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 w-fit px-2 py-0.5 rounded-lg">
                            IDENTIFIER: {log.resourceId.slice(-8)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black ${
                        log.metadata.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${log.metadata.status === 'SUCCESS' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        {log.metadata.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-3 text-slate-300 hover:text-indigo-600 hover:bg-white hover:shadow-md rounded-2xl transition-all"
                      >
                        <Eye size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-8 py-6 bg-slate-50/30 backdrop-blur-sm border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Página {page} de {totalPages}</span>
            <div className="flex gap-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-6 py-2.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 disabled:opacity-30 hover:shadow-sm transition-all"
              >
                Anterior
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-6 py-2.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 disabled:opacity-30 hover:shadow-sm transition-all"
              >
                Próximo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal - Premium Glass */}
      {selectedLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[999] flex items-center justify-center p-8 transition-all animate-in fade-in duration-300">
          <div className="bg-white/90 backdrop-blur-2xl rounded-[40px] shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden border border-white/40 animate-in zoom-in-95 duration-500">
            <div className="p-10 border-b border-slate-100/50 flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-indigo-600 mb-1">
                   <Activity size={16} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Detalhes do Evento</span>
                </div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">
                  Análise de Payload
                </h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-all"
              >
                <ArrowLeft size={24} />
              </button>
            </div>
            
            <div className="p-10 overflow-y-auto space-y-10 custom-scrollbar">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block">Endpoint / URL</span>
                  <div className="flex items-center gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                     <ExternalLink size={14} className="text-slate-300" />
                     <p className="text-xs font-mono text-slate-600 break-all">{selectedLog.metadata.url}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block">Contexto de Rede</span>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-800">{selectedLog.metadata.ip || 'INTERNAL_API'}</p>
                    <p className="text-[10px] text-slate-400 leading-relaxed truncate font-medium">{selectedLog.metadata.userAgent || 'Unknown Agent'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Data de Segurança</span>
                  <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Copiar JSON</button>
                </div>
                <div className="bg-slate-950 rounded-[32px] p-8 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-50">
                     <History size={16} className="text-slate-600" />
                  </div>
                  <pre className="text-indigo-400 text-xs font-mono overflow-x-auto max-h-[400px] scrollbar-thin scrollbar-thumb-slate-800 tracking-tight leading-relaxed">
                    {JSON.stringify(selectedLog.payload, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
            
            <div className="p-8 bg-slate-50/50 backdrop-blur-sm border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="premium-gradient text-white px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 transition-all hover:scale-105"
              >
                Concluir Análise
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
