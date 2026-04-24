import { useState } from 'react';
import Cookies from 'js-cookie';
import { useQuery } from '@tanstack/react-query';
import TraceabilityView from '../reports/components/TraceabilityView';
import { useParams } from 'react-router';
import { 
  Zap, 
  Activity, 
  Download, 
  ChevronRight, 
  Filter, 
  Target, 
  FileText,
  BarChart3
} from 'lucide-react';

const BASE_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:5001/admin';

export default function MonitoringScreen() {
  const { orgId } = useParams();
  const [selectedFlowId, setSelectedFlowId] = useState<string>('');

  const token = Cookies.get('token-http-request');
  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  async function apiFetch(url: string) {
    const res = await fetch(url, { method: 'GET', headers: authHeaders });
    if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
    return res.json();
  }

  const flowsQ = useQuery({
    queryKey: ['flows-list', orgId],
    queryFn: () => apiFetch(`${BASE_URL}/flows?organizationId=${orgId}`),
    enabled: !!orgId,
  });

  const flows = flowsQ.data?.data || [];

  const dropoffQ = useQuery({
    queryKey: ['monitoring-dropoff', selectedFlowId],
    queryFn: () => apiFetch(`${BASE_URL}/reports/flow-dropoff?flowId=${selectedFlowId}&status=ACTIVE`),
    enabled: !!selectedFlowId,
  });

  function exportCsv(rows: any[], filename = 'monitoramento_ativo.csv') {
    if (!rows?.length) return;
    const keys = Object.keys(rows[0]);
    const csv = [
      keys.join(','),
      ...rows.map(r =>
        keys.map(k => {
          const v = r[k] === null || r[k] === undefined ? '' : String(r[k]);
          return `"${v.replace(/"/g, '""')}"`;
        }).join(','),
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const handleExport = () => {
    const data = dropoffQ.data?.data || [];
    const exportData = data.map((item: any) => ({
      ID_No: item.nodeId,
      Nome_No: item.nodeName,
      Sessoes_Ativas: item.count
    }));
    exportCsv(exportData);
  };

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-10 relative">
      {/* Ambient background decoration */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-50/20 blur-[100px] rounded-full -z-10" />

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-[24px] bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-xl shadow-blue-200/50 group hover:rotate-6 transition-transform">
             <Zap size={32} className="text-white fill-white/20" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Live Monitor</h1>
            <div className="flex items-center gap-3">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-sm shadow-emerald-200"></span>
              </span>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Sessões Ativas em Tempo Real</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 p-3 bg-white/40 backdrop-blur-xl rounded-[28px] border border-white/60 shadow-premium">
          <div className="relative min-w-[300px] group">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-blue-500 transition-colors">
              <Filter size={18} />
            </div>
            <select
              value={selectedFlowId}
              onChange={(e) => setSelectedFlowId(e.target.value)}
              className="w-full pl-14 pr-10 py-4 bg-white border border-slate-100 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer shadow-sm"
            >
              <option value="">Selecione um Fluxo</option>
              {flows.map((f: any) => (
                <option key={f._id} value={f._id}>{f.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleExport}
            disabled={!selectedFlowId || dropoffQ.isLoading}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 shadow-lg shadow-indigo-100/50 active:scale-95"
          >
            <Download size={18} />
            Exportar BI
          </button>
        </div>
      </header>

      <div className="glass-card overflow-hidden animate-in fade-in zoom-in-95 duration-1000 border-white/60 p-0 shadow-2xl shadow-slate-200/40">
        <div className="bg-white/50 p-10 min-h-[600px]">
           <TraceabilityView flowId={selectedFlowId} status="ACTIVE" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-10 space-y-6 hover:shadow-2xl transition-all group duration-500">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
             <Activity size={24} />
          </div>
          <div className="space-y-3">
             <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">Fluxo Operacional</h4>
             <p className="text-sm font-bold text-slate-700 leading-relaxed">
               Acompanhe em tempo real onde seus usuários estão navegando no seu ecossistema.
             </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest cursor-pointer hover:gap-4 transition-all w-fit">
             Analisar Métricas <ChevronRight size={14} />
          </div>
        </div>

        <div className="glass-card p-10 space-y-6 hover:shadow-2xl transition-all group duration-500 border-indigo-100/40">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
             <Target size={24} />
          </div>
          <div className="space-y-3">
             <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">Ponto de Evasão</h4>
             <p className="text-sm font-bold text-slate-700 leading-relaxed">
               Identifique gargalos no seu fluxo e melhore a taxa de conversão do seu bot.
             </p>
          </div>
          <div className="px-5 py-2 bg-blue-50 rounded-full text-[10px] font-black text-blue-600 uppercase tracking-widest w-fit">
             Auto-Insights Ativo
          </div>
        </div>

        <div className="glass-card p-10 space-y-6 hover:shadow-2xl transition-all group duration-500">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
             <FileText size={24} />
          </div>
          <div className="space-y-3">
             <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Auditoria de Histórico</h4>
             <p className="text-sm font-bold text-slate-700 leading-relaxed">
               Clique em qualquer nó do mapa para ver as transcrições detalhadas e o contexto de cada conversa.
             </p>
          </div>
          <div className="flex items-center gap-3">
             <BarChart3 size={16} className="text-emerald-400" />
             <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Logs em conformidade</span>
          </div>
        </div>
      </div>
    </div>
  );
}
