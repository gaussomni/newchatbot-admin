import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import Cookies from 'js-cookie';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import {
  MessageSquareOff,
  Megaphone,
  Filter,
  BarChart2,
  GitBranch,
  Users as UsersIcon,
  Clock,
  Zap,
  History,
  Calendar,
  ChevronRight,
  Download,
  Search,
  CheckCircle2,
  AlertCircle,
  BriefcaseBusinessIcon,
  MessageSquare,
  X,
  BarChart3,
} from 'lucide-react';

import TraceabilityView from './components/TraceabilityView';
import OperatorSessionsView from './components/OperatorSessionsView';
import ActivityLogView from './components/ActivityLogView';
import { formatDateTime } from '../../helpers';
import { getFlowsService } from '../../services/flows/flows.service';
import { getCampaignsService } from '../../services/campaigns/campaigns.service';
import useOrg from '../../hooks/useOrg';

// ─── Types ───────────────────────────────────────────────────────────────────

type UnansweredSession = {
  _id: string;
  sessionId: string;
  channel: string;
  identifier: string;
  botId?: string;
  variables?: Record<string, unknown>;
  lastInteractionAt?: number;
  createdAt?: string | number | Date;
};

type CampaignSummary = {
  success: boolean;
  campaignId: string;
  summary: {
    sent?: number;
    replies?: number;
    statuses?: Record<string, number>;
    byDirection?: Record<string, number>;
  };
  recipients?: number;
};

type FlowVisit = { _id: string; visits: number };
type FlowTransition = { _id: { from: string; to: string }; count: number };

// ─── Helpers ─────────────────────────────────────────────────────────────────

const BASE_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:5001/admin';

function now24hAgo() {
  return new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString().slice(0, 16);
}
function nowISO() {
  return new Date().toISOString().slice(0, 16);
}

function exportCsv(rows: Record<string, unknown>[], filename = 'report.csv') {
  if (!rows?.length) return;
  const keys = Array.from(
    rows.reduce((acc, r) => { Object.keys(r).forEach(k => acc.add(k)); return acc; }, new Set<string>()),
  );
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
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// ─── Sub-components ──────────────────────────────────────────────────────────

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#06b6d4', '#f43f5e'];

function StatusBadge({ loading }: { loading: boolean }) {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-all duration-300 ${loading ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 border border-amber-200 dark:border-amber-800' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 border border-emerald-200 dark:border-emerald-800'}`}>
      <span className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-500 animate-pulse outline outline-amber-500/30' : 'bg-emerald-500 animate-pulse outline outline-emerald-500/30'}`} />
      {loading ? 'Sincronizando...' : 'Dados Ao Vivo'}
    </div>
  );
}

function ExportBtn({ rows, filename }: { rows: Record<string, unknown>[]; filename: string }) {
  return (
    <button
      onClick={() => exportCsv(rows, filename)}
      className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-xl border border-slate-100 shadow-sm transition-all hover:shadow-md hover:scale-105 active:scale-95"
    >
      <Download size={14} />
      Exportar CSV
    </button>
  );
}

function ErrorMsg({ msg }: { msg: string }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 shadow-sm text-sm font-medium animate-in fade-in zoom-in-95">
      <AlertCircle size={18} />
      <span>Erro ao carregar dados: {msg}</span>
    </div>
  );
}

function EmptyMsg({ msg = 'Nenhum dado encontrado para o período.' }: { msg?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-800">
        <Search size={28} className="text-slate-300 dark:text-slate-700" />
      </div>
      <p className="text-slate-400 dark:text-slate-500 font-medium text-sm text-center max-w-xs">{msg}</p>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

const NAV_GROUPS = [
  {
    title: 'Eventos',
    items: [
      //{ id: 'realtime_dashboard', label: 'Dashboard em Tempo Real', icon: LayoutDashboard },
      { id: 'business_events', label: 'Eventos de Negócio', icon: BriefcaseBusinessIcon },
    ]
  },
  {
    title: 'Sessões & Mensagens',
    items: [
      { id: 'session_volume', label: 'Volume de Sessões', icon: BarChart2 },
      { id: 'message_volume', label: 'Volume de Mensagens', icon: GitBranch },
      { id: 'operator_sessions', label: 'Conversas por Operador', icon: UsersIcon },
      { id: 'activity_log', label: 'Log de Atividades', icon: History },
      { id: 'history', label: 'Rastreabilidade', icon: History },
    ]
  },
  {
    title: 'Performance',
    items: [
      { id: 'funnel', label: 'Funil de Fluxos', icon: Filter },
      //{ id: 'top_flows', label: 'Fluxos Populares', icon: GitBranch },
      //{ id: 'top_users', label: 'Top Usuários', icon: UsersIcon },
      { id: 'busiest_hours', label: 'Horários de Pico', icon: Clock },
    ]
  },
  {
    title: 'Canais & Campanhas',
    items: [
      { id: 'campaign', label: 'Relatório de Campanhas', icon: Megaphone },
    ]
  }
] as const;

type TabId = typeof NAV_GROUPS[number]['items'][number]['id'];

export default function ReportsScreen() {
  const { orgId } = useOrg();
  const [activeTab, setActiveTab] = useState<TabId>('business_events');

  // Shared filter state
  const [rangeFrom, setRangeFrom] = useState(now24hAgo);
  const [rangeTo, setRangeTo] = useState(nowISO);

  // Unanswered-specific
  const [hours, setHours] = useState(24);
  const [channel, setChannel] = useState('');
  const [limit, setLimit] = useState(20);
  const [page, setPage] = useState(1);

  // Campaign-specific
  const [campaignId, setCampaignId] = useState('');

  // Funnel-specific
  const [flowId, setFlowId] = useState('');

  // Event-specific
  const [selectedEventName, setSelectedEventName] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const [historyStatus, setHistoryStatus] = useState<'CLOSED' | 'BOT' | 'ACTIVE' | 'ALL'>('CLOSED');

  const token = Cookies.get('token-http-request');
  const authHeaders = useMemo(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }), [token]);

  const POLL = 10_000; // 10s polling for all tabs

  async function apiFetch(url: string) {
    const res = await fetch(url, { method: 'GET', headers: authHeaders });
    if (!res.ok) {
      if (res.status === 404) return { success: true, data: [] };
      throw new Error((await res.text()) || `HTTP ${res.status}`);
    }
    return res.json();
  }

  // ─── Lookup Data Queries ───────────────────────────────────────────────────

  const { data: flowsLookup = [] } = useQuery({
    queryKey: ['flows-lookup'],
    queryFn: () => getFlowsService(),
  });

  const { data: campaignsRes } = useQuery({
    queryKey: ['campaigns-lookup'],
    queryFn: () => getCampaignsService(undefined, 1, 100),
  });

  const campaignsLookup = campaignsRes?.data || [];

  const { data: operatorsLookup = [] } = useQuery({
    queryKey: ['operators-lookup', orgId],
    queryFn: () => apiFetch(`${BASE_URL}/livechat/reports/operators${orgId ? `?organizationId=${orgId}` : ''}`),
    select: (d) => d || [],
  });

  // ─── Reports Queries (one per tab) ─────────────────────────────────────────

  const targetFlowId = flowId || (flowsLookup.length > 0 ? flowsLookup[0]._id : '69c2e995f6b1295afb818c41');

  const realtimeQ = useQuery({
    queryKey: ['realtime', targetFlowId],
    queryFn: () => apiFetch(`${BASE_URL}/reports/flow-funnel?flowId=${targetFlowId}`),
    refetchInterval: POLL,
    enabled: (activeTab as any) === 'realtime_dashboard' && !!targetFlowId,
  });

  const unansweredQ = useQuery({
    queryKey: ['unanswered', hours, channel, limit, page],
    queryFn: () => {
      const p = new URLSearchParams({ hours: String(hours), limit: String(limit), page: String(page) });
      if (channel) p.set('channel', channel);
      return apiFetch(`${BASE_URL}/reports/unanswered-sessions?${p}`);
    },
    refetchInterval: POLL,
    enabled: activeTab === 'unanswered',
  });

  const campaignQ = useQuery({
    queryKey: ['campaign', campaignId, rangeFrom, rangeTo],
    queryFn: () => {
      const p = new URLSearchParams();
      if (rangeFrom) p.set('from', new Date(rangeFrom).toISOString());
      if (rangeTo) p.set('to', new Date(rangeTo).toISOString());
      return apiFetch(`${BASE_URL}/reports/campaign-summary?campaignId=${encodeURIComponent(campaignId)}&${p}`);
    },
    select: (d) => d as CampaignSummary,
    refetchInterval: POLL,
    enabled: activeTab === 'campaign' && !!campaignId,
  });

  const campaignDetailedQ = useQuery({
    queryKey: ['campaign-detailed', campaignId],
    queryFn: () => apiFetch(`${BASE_URL}/reports/campaign-report/${encodeURIComponent(campaignId)}`),
    refetchInterval: POLL,
    enabled: activeTab === 'campaign' && !!campaignId,
  });

  const funnelQ = useQuery({
    queryKey: ['funnel', flowId],
    queryFn: () => apiFetch(`${BASE_URL}/reports/flow-funnel?flowId=${encodeURIComponent(flowId)}`),
    refetchInterval: POLL,
    enabled: activeTab === 'funnel' && !!flowId,
  });

  const sessionVolumeQ = useQuery({
    queryKey: ['sessionVolume', rangeFrom, rangeTo],
    queryFn: () => {
      const p = new URLSearchParams();
      if (rangeFrom) p.set('from', new Date(rangeFrom).toISOString());
      if (rangeTo) p.set('to', new Date(rangeTo).toISOString());
      return apiFetch(`${BASE_URL}/reports/session-volume?${p}`);
    },
    select: (d) => (d.data ?? []) as Record<string, unknown>[],
    refetchInterval: POLL,
    enabled: activeTab === 'session_volume',
  });

  const messageVolumeQ = useQuery({
    queryKey: ['messageVolume', rangeFrom, rangeTo],
    queryFn: () => {
      const p = new URLSearchParams();
      if (rangeFrom) p.set('from', new Date(rangeFrom).toISOString());
      if (rangeTo) p.set('to', new Date(rangeTo).toISOString());
      return apiFetch(`${BASE_URL}/reports/message-volume?${p}`);
    },
    select: (d) => (d.data ?? []) as Record<string, unknown>[],
    refetchInterval: POLL,
    enabled: activeTab === 'message_volume',
  });

  const topFlowsQ = useQuery({
    queryKey: ['topFlows', rangeFrom, rangeTo],
    queryFn: () => {
      const p = new URLSearchParams();
      if (rangeFrom) p.set('from', new Date(rangeFrom).toISOString());
      if (rangeTo) p.set('to', new Date(rangeTo).toISOString());
      return apiFetch(`${BASE_URL}/reports/top-flows?${p}`);
    },
    select: (d) => (d.data ?? []) as Record<string, unknown>[],
    refetchInterval: POLL,
    enabled: (activeTab as any) === 'top_flows',
  });

  const topUsersQ = useQuery({
    queryKey: ['topUsers', rangeFrom, rangeTo],
    queryFn: () => {
      const p = new URLSearchParams();
      if (rangeFrom) p.set('from', new Date(rangeFrom).toISOString());
      if (rangeTo) p.set('to', new Date(rangeTo).toISOString());
      return apiFetch(`${BASE_URL}/reports/top-users?${p}`);
    },
    select: (d) => (d.data ?? []) as Record<string, unknown>[],
    refetchInterval: POLL,
    enabled: (activeTab as any) === 'top_users',
  });

  const busiestHoursQ = useQuery({
    queryKey: ['busiestHours', rangeFrom, rangeTo],
    queryFn: () => {
      const p = new URLSearchParams();
      if (rangeFrom) p.set('from', new Date(rangeFrom).toISOString());
      if (rangeTo) p.set('to', new Date(rangeTo).toISOString());
      return apiFetch(`${BASE_URL}/reports/busiest-hours?${p}`);
    },
    select: (d) => (d.data ?? []) as Record<string, unknown>[],
    refetchInterval: POLL,
    enabled: activeTab === 'busiest_hours',
  });

  const eventNamesQ = useQuery({
    queryKey: ['eventNames'],
    queryFn: () => apiFetch(`${BASE_URL}/reports/events/names`),
    select: (d) => (d.data ?? []) as string[],
    enabled: activeTab === 'business_events',
  });

  const eventSummaryQ = useQuery({
    queryKey: ['eventSummary', selectedEventName, rangeFrom, rangeTo],
    queryFn: () => {
      const p = new URLSearchParams({ eventName: selectedEventName });
      if (rangeFrom) p.set('from', new Date(rangeFrom).toISOString());
      if (rangeTo) p.set('to', new Date(rangeTo).toISOString());
      return apiFetch(`${BASE_URL}/reports/events/summary?${p}`);
    },
    select: (d) => (d.data ?? []) as { _id: string; count: number }[],
    enabled: activeTab === 'business_events' && !!selectedEventName,
  });

  const transcriptQ = useQuery({
    queryKey: ['transcript', selectedSessionId],
    queryFn: () => apiFetch(`${BASE_URL}/reports/session-messages/${selectedSessionId}`),
    enabled: !!selectedSessionId,
  });



  // ─── Helpers & Renderers ───────────────────────────────────────────────────

  const needsDateRange = !['unanswered'].includes(activeTab as any);


  function renderUnanswered() {
    const { data = [], isLoading, error } = unansweredQ;
    if (isLoading && !data.length) return <EmptyMsg msg="Buscando sessões sem resposta..." />;
    if (error) return <ErrorMsg msg={(error as Error).message} />;
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-widest">Sessões Pendentes</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Sessões ativas no chatbot por mais de 30 minutos sem conclusão</p>
          </div>
          <ExportBtn rows={data as any} filename="nao_respondidas.csv" />
        </div>
        <div className="flex flex-wrap gap-6 items-end p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5 flex-1 min-w-[120px]">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Janela (Horas)</label>
            <input
              type="number"
              value={hours}
              onChange={e => {
                setHours(Number(e.target.value));
                setPage(1);
              }}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
          <div className="space-y-1.5 flex-1 min-w-[120px]">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Canal</label>
            <select
              value={channel}
              onChange={e => {
                setChannel(e.target.value);
                setPage(1);
              }}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
            >
              <option value="">Todos Canais</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="sms">SMS</option>
              <option value="web">Webchat</option>
            </select>
          </div>
          <div className="space-y-1.5 flex-1 min-w-[120px]">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Máx. Registros</label>
            <input
              type="number"
              value={limit}
              onChange={e => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
          <ExportBtn rows={unansweredQ.data?.data ?? []} filename="sessoes_nao_respondidas.csv" />
        </div>

        {!data.length ? <EmptyMsg msg="Nenhuma sessão não respondida encontrada neste filtro." /> : (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
                <thead className="bg-slate-50 dark:bg-slate-900/50">
                  <tr className="text-left text-[10px] text-slate-500 uppercase font-black tracking-widest">
                    <th className="px-6 py-4">ID Sessão</th>
                    <th className="px-6 py-4">Identificador</th>
                    <th className="px-6 py-4">Canal</th>
                    <th className="px-6 py-4">Última Interação</th>
                    <th className="px-6 py-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {data.map(s => (
                    <tr key={s._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="px-6 py-4 font-mono text-xs text-slate-400 group-hover:text-blue-500">{s.sessionId}</td>
                      <td className="px-6 py-4 text-sm font-bold">{s.identifier}</td>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {s.channel}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {s.lastInteractionAt ? formatDateTime(s.lastInteractionAt) : '—'}
                      </td>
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
            {unansweredQ.data?.meta && unansweredQ.data.meta.pageCount > 1 && (
              <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span>Mostrando {((page - 1) * limit) + 1} - {Math.min(page * limit, unansweredQ.data.meta.total)} de {unansweredQ.data.meta.total} sessões</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setPage(p => Math.max(1, p - 1)); }}
                    disabled={page === 1}
                    className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded shadow-sm disabled:opacity-50 hover:bg-slate-50 transition-colors"
                  >
                    Anterior
                  </button>
                  <span className="px-2">Página {page} de {unansweredQ.data.meta.pageCount}</span>
                  <button
                    onClick={() => { setPage(p => Math.min(unansweredQ.data.meta.pageCount, p + 1)); }}
                    disabled={page >= unansweredQ.data.meta.pageCount}
                    className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded shadow-sm disabled:opacity-50 hover:bg-slate-50 transition-colors"
                  >
                    Próximo
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  function renderCampaign() {
    const { data, isLoading, error } = campaignQ;

    return (
      <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-widest">Relatório de Campanhas</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Acompanhe o desempenho de entrega e conversão das suas campanhas</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100 dark:border-indigo-800/50">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-indigo-600 uppercase tracking-tighter">Selecionar Campanha</label>
            <select
              value={campaignId}
              onChange={e => setCampaignId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-800 text-sm font-bold text-indigo-900 dark:text-indigo-300 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
            >
              <option value="">Escolha uma campanha na lista...</option>
              {(Array.isArray(campaignsLookup) ? campaignsLookup : (campaignsLookup as any)?.data || []).map((c: any) => (
                <option key={c._id} value={c._id}>{c.name} ({new Date(c.createdAt || '').toLocaleDateString()})</option>
              ))}
            </select>
          </div>
          <div className="flex items-end justify-end gap-3">
            {campaignDetailedQ.data?.data && (
              <button
                onClick={() => {
                  const rows = campaignDetailedQ.data.data.map((r: any) => ({
                    Telefone: r.phone,
                    Respondeu: r.responded ? 'Sim' : 'Não',
                    Status: r.status,
                    Eventos: (r.events || []).map((ev: any) => `${ev.name}: ${ev.value}`).join('; '),
                    'Data Envio': new Date(r.createdAt || r.lastInteractionAt).toLocaleString()
                  }));
                  exportCsv(rows, `detalhado_campanha_${campaignId}.csv`);
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 active:scale-95"
              >
                <Download size={14} />
                Relatório Detalhado
              </button>
            )}
          </div>
        </div>

        {!campaignId ? (
          <div className="py-12 bg-white dark:bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
            <Megaphone size={48} className="text-slate-200 dark:text-slate-800 mb-4" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs text-center px-8">Selecione uma campanha acima para visualizar os dados de conversão e entrega.</p>
          </div>
        ) : isLoading && !data ? (
          <EmptyMsg msg="Carregando estatísticas da campanha..." />
        ) : error ? (
          <ErrorMsg msg={(error as Error).message} />
        ) : data ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Quantidade Total de Números', value: campaignDetailedQ.data.count ?? 0, icon: CheckCircle2, sub: 'Recipients alcançados' },
                { label: 'Quantidade Total de Números que Interagiram', value: data.summary?.replies ?? 0, icon: MessageSquareOff, sub: 'Engajamento único' },
                {
                  label: 'Taxa de Conversão',
                  value: `${((data.summary?.replies / data.summary?.sent) * 100 || 0).toFixed(1)}%`,
                  icon: UsersIcon,
                  sub: 'Respostas vs Disparos'
                },
              ].map(c => (
                <div key={c.label} className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-80">{c.label}</div>
                    <div className="text-4xl font-black text-slate-900 dark:text-gray-100">{c.value}</div>
                    <div className="text-[10px] text-slate-400 font-medium italic">{c.sub}</div>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl text-blue-500">
                    <c.icon size={20} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-[380px]">
                <h4 className="font-black text-slate-800 dark:text-gray-200 mb-8 text-sm uppercase tracking-widest border-l-4 border-blue-500 pl-3">Engajamento</h4>
                <ResponsiveContainer width="100%" height="80%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Enviadas', value: data.summary?.sent ?? 0 },
                        { name: 'Respostas', value: data.summary?.replies ?? 0 },
                      ]}
                      cx="50%" cy="45%"
                      innerRadius={70} outerRadius={100}
                      paddingAngle={8}
                      dataKey="value"
                      label={({ name, percent }: any) => {
                        if (name === undefined || percent === undefined) return '';
                        return `${name} (${(percent * 100).toFixed(0)}%)`;
                      }}
                    >
                      <Cell fill="#3b82f6" />
                      <Cell fill="#10b981" />
                    </Pie>
                    <RechartsTooltip />
                    <Legend verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              </div>


              {/* NEW: Business Event Segment */}
              <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-[380px] lg:col-span-2">
                <h4 className="font-black text-slate-800 dark:text-gray-200 mb-8 text-sm uppercase tracking-widest border-l-4 border-purple-500 pl-3">Distribuição de Eventos de Negócio (Respostas)</h4>

                {campaignDetailedQ.isLoading ? (
                  <div className="h-[60%] flex items-center justify-center text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Calculando métricas de negócio...</div>
                ) : !campaignDetailedQ.data?.data?.some((r: any) => r.events?.length > 0) ? (
                  <div className="h-[60%] flex flex-col items-center justify-center opacity-40">
                    <Zap size={32} className="text-slate-300 mb-2" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nenhum evento capturado nesta campanha</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="80%">
                    <PieChart>
                      <Pie
                        data={(() => {
                          const counts: Record<string, number> = {};
                          campaignDetailedQ.data.data.forEach((r: any) => {
                            (r.events || []).forEach((ev: any) => {
                              const key = `${ev.name}: ${ev.value}`;
                              counts[key] = (counts[key] || 0) + 1;
                            });
                          });
                          return Object.keys(counts).map(name => ({ name, value: counts[name] }));
                        })()}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }: any) => {
                          const labelName = typeof name === 'object' ? JSON.stringify(name) : String(name);
                          return `${labelName.length > 20 ? labelName.slice(0, 20) + '...' : labelName} (${((percent || 0) * 100).toFixed(0)}%)`;
                        }}
                      >
                        {COLORS.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <RechartsTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  function renderFunnel() {
    const { data, isLoading, error } = funnelQ;

    return (
      <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-widest">Análise de Funil</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Acompanhe a jornada entre os nós e identifique pontos de abandono</p>
          </div>
        </div>
        <div className="p-5 bg-blue-50/30 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-800/50 flex flex-wrap gap-6 items-end">
          <div className="space-y-1.5 flex-1 min-w-[280px]">
            <label className="text-xs font-bold text-blue-600 uppercase tracking-tighter">Selecione o Fluxo para Análise</label>
            <select
              value={flowId}
              onChange={e => setFlowId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-800 text-sm font-bold text-blue-900 dark:text-blue-300 shadow-sm focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
            >
              <option value="">Escolha um fluxo...</option>
              {flowsLookup.map(f => (
                <option key={f._id} value={f._id}>{f.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            {data && <ExportBtn rows={data.visits as any} filename="funil_visitas.csv" />}
            {data && <ExportBtn rows={data.transitions as any} filename="funil_transicoes.csv" />}
          </div>
        </div>

        {!flowId ? (
          <div className="py-12 bg-white dark:bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
            <Filter size={48} className="text-slate-200 dark:text-slate-800 mb-4" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs text-center px-8">Selecione um Bot Flow acima para ver como os usuários estão navegando pelos nós.</p>
          </div>
        ) : isLoading && !data ? (
          <EmptyMsg msg="Gerando funil de visualização..." />
        ) : error ? (
          <ErrorMsg msg={(error as Error).message} />
        ) : data ? (
          <>
            <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-[450px]">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-8 flex items-center gap-2">
                <BarChart2 size={18} className="text-blue-500" />
                Navegação Única por Nó
              </h4>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart
                  data={(data.visits || []).map((v: any) => ({
                    name: v.label,
                    label: v.label.length > 20 ? v.label.slice(0, 20) + '…' : v.label,
                    visits: v.visits
                  }))}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                  <YAxis dataKey="label" type="category" width={110} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} />
                  <Bar dataKey="visits" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Matriz de Fluxo (Transições)</h4>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total de Links: {data.transitions?.length || 0}</div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
                  <thead className="bg-slate-50/30 dark:bg-slate-900/30 text-[10px] text-slate-500 uppercase font-black tracking-widest">
                    <tr>
                      <th className="px-6 py-4 text-left">Nó de Origem</th>
                      <th className="px-6 py-4 text-left text-blue-600">Nó de Destino</th>
                      <th className="px-6 py-4 text-right">Ocorrências</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {(data.transitions || []).map((t: any) => (
                      <tr key={`${t._id.from}-${t._id.to}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-xs text-slate-700 dark:text-slate-300" title={t._id.from}>{t.fromLabel}</td>
                        <td className="px-6 py-4 font-semibold text-xs text-blue-500" title={t._id.to}>{t.toLabel}</td>
                        <td className="px-6 py-4 font-black text-right text-sm">{t.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  function renderBusinessEvents() {
    const { data: names = [], isLoading: namesLoading } = eventNamesQ;
    const { data: summary = [], isLoading: summaryLoading } = eventSummaryQ;

    const chartData = summary.map((s: any) => ({ name: s._id, value: s.count }));
    const total = summary.reduce((acc: number, s: any) => acc + s.count, 0);

    return (
      <div className="space-y-8 animate-in zoom-in-95 duration-500">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-widest">Gatilhos de Negócio</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Monitoramento de métricas personalizadas e eventos de fluxos</p>
          </div>
        </div>
        <div className="p-5 bg-purple-50/30 dark:bg-purple-900/10 rounded-2xl border border-purple-100 dark:border-purple-800/50 flex flex-wrap gap-6 items-end">
          <div className="space-y-1.5 flex-1 min-w-[280px]">
            <label className="text-xs font-bold text-purple-600 uppercase tracking-tighter">Tipo de Evento</label>
            <select
              value={selectedEventName}
              onChange={e => setSelectedEventName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-sm font-bold text-purple-900 dark:text-purple-300 transition-all outline-none"
              disabled={namesLoading}
            >
              <option value="">Escolha um evento monitorado...</option>
              {names.map((n: string) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          {selectedEventName && <ExportBtn rows={summary as any} filename={`evento_${selectedEventName}.csv`} />}
        </div>

        {summaryLoading ? (
          <EmptyMsg msg="Processando eventos..." />
        ) : !selectedEventName ? (
          <div className="py-12 flex flex-col items-center justify-center opacity-40">
            <Zap size={48} className="text-purple-500 mb-4" />
            <p className="text-xs font-black uppercase tracking-widest text-slate-500">Selecione um evento acima para dados segmentados.</p>
          </div>
        ) : summary.length === 0 ? (
          <EmptyMsg msg="Nenhum dado encontrado para este evento no período sugerido." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-[420px]">
              <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-8 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50 -m-8 p-6 px-8 rounded-t-2xl border-b dark:border-slate-700">
                <span>Distribuição de Valores</span>
                <span className="text-[10px] font-black bg-purple-100 dark:bg-purple-900/40 text-purple-600 px-2 py-1 rounded-full uppercase tracking-tighter">Total: {total}</span>
              </h4>
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%" cy="50%"
                    innerRadius={85} outerRadius={120}
                    paddingAngle={6}
                    dataKey="value"
                    label={({ name, percent }) => {
                      const labelName = typeof name === 'object' ? JSON.stringify(name) : String(name);
                      return `${labelName} (${((percent || 0) * 100).toFixed(0)}%)`;
                    }}
                  >
                    {chartData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
              <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                <h4 className="font-bold text-slate-700 dark:text-slate-200 text-sm">Tabela de Incidência</h4>
              </div>
              <div className="flex-1 overflow-auto">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0 z-10">
                    <tr className="text-left text-[10px] text-slate-500 uppercase font-black tracking-widest">
                      <th className="px-6 py-4">Valor Capturado</th>
                      <th className="px-6 py-4 text-right">Qtd</th>
                      <th className="px-6 py-4 text-right">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {summary.map((s: any, i: number) => (
                      <tr key={s._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-3">
                          <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          {typeof s._id === 'object' ? JSON.stringify(s._id) : String(s._id)}
                        </td>
                        <td className="px-6 py-4 text-sm text-right font-black">{s.count}</td>
                        <td className="px-6 py-4 text-sm text-right text-slate-400 font-medium italic">
                          {((s.count / total) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderBusiestHoursChart() {
    const { data = [], isLoading, error } = busiestHoursQ;
    if (isLoading && !data.length) return <EmptyMsg msg="Analisando horários de pico..." />;
    if (error) return <ErrorMsg msg={(error as Error).message} />;
    if (!data.length) return <EmptyMsg />;

    // Initialize 24 hours
    const hoursMap: Record<number, any> = {};
    for (let i = 0; i < 24; i++) {
      hoursMap[i] = { name: `${String(i).padStart(2, '0')}:00`, 'Entrada (IN)': 0, 'Saída (OUT)': 0 };
    }

    // Fill with data
    (data as any[]).forEach(curr => {
      const h = curr._id.hour;
      const key = curr._id.direction === 'IN' ? 'Entrada (IN)' : 'Saída (OUT)';
      if (hoursMap[h]) {
        hoursMap[h][key] = curr.count;
      }
    });

    const chartData = Object.values(hoursMap);

    return (
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-widest">Distribuição por Horário</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Frequência de mensagens acumulada por hora do dia</p>
          </div>
          <ExportBtn rows={data as any} filename="picos_horario.csv" />
        </div>
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 h-[480px]">
          <ResponsiveContainer width="100%" height="95%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
              <RechartsTooltip cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 11, fontWeight: 700 }} />
              <Bar dataKey="Entrada (IN)" stackId="a" fill="#6366f1" radius={[0, 0, 0, 0]} barSize={24} />
              <Bar dataKey="Saída (OUT)" stackId="a" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  function renderGenericTrendChart(query: any, title: string, description: string, filename: string, type: 'bar' | 'area') {
    const { data = [], isLoading, error } = query;
    if (isLoading && !data.length) return <EmptyMsg msg={`Processando dados de ${title.toLowerCase()}...`} />;
    if (error) return <ErrorMsg msg={(error as Error).message} />;
    if (!data.length) return <EmptyMsg />;

    const isSession = filename === 'volume_sessoes.csv';

    const parsed = (data as any[]).reduce((acc: any, curr: any) => {
      const date = curr._id.date || 'Desconhecido';
      const key = isSession ? `${curr._id.status}-${curr._id.channel}` : (curr._id.direction === 'IN' ? 'Entrada (IN)' : 'Saída (OUT)');
      if (!acc[date]) acc[date] = { name: date };
      acc[date][key] = curr.count;
      return acc;
    }, {});
    const chartData = Object.values(parsed).sort((a: any, b: any) => a.name.localeCompare(b.name));
    const keys = Array.from(new Set(data.map((c: any) => isSession ? `${c._id.status}-${c._id.channel}` : (c._id.direction === 'IN' ? 'Entrada (IN)' : 'Saída (OUT)'))));

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-widest">{title}</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{description}</p>
          </div>
          <ExportBtn rows={data as any} filename={filename} />
        </div>
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 h-[480px]">
          <ResponsiveContainer width="100%" height="95%">
            {type === 'bar' ? (
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 11, fontWeight: 700 }} />
                {keys.map((k, i) => (
                  <Bar key={String(k)} dataKey={String(k)} stackId="a" fill={COLORS[i % COLORS.length]} radius={i === keys.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]} barSize={45} />
                ))}
              </BarChart>
            ) : (
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <RechartsTooltip />
                <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 11, fontWeight: 700 }} />
                {keys.map((k, i) => (
                  <Area key={String(k)} type="monotone" dataKey={String(k)} stackId="a" stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.2} strokeWidth={3} />
                ))}
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // ─── Shared Range Header ──────────────────────────────────────────────────

  const renderHeader = () => (
    <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6 mb-8 mt-4 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
          {(NAV_GROUPS.flatMap(g => g.items) as any[]).find((i: any) => i.id === activeTab)?.label || 'Relatórios'}
          <span className="p-1 px-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 text-[10px] font-black uppercase tracking-tighter self-end mb-1 border border-blue-100 dark:border-blue-800">Analytics</span>
        </h1>
        <p className="text-slate-500 font-medium text-sm">Dados consolidados da sua operação.</p>
      </div>

      <div className="flex flex-wrap gap-4 items-center">
        <StatusBadge loading={activeTab !== 'history' && realtimeQ.isFetching} />

        {needsDateRange && (
          <div className="flex items-center bg-white dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all focus-within:ring-4 focus-within:ring-blue-500/10">
            <div className="flex items-center px-4 gap-2 border-r border-slate-100 dark:border-slate-700 group">
              <Calendar size={14} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
              <input
                type="datetime-local"
                lang="pt-BR"
                value={rangeFrom}
                onChange={e => setRangeFrom(e.target.value)}
                className="bg-transparent border-none text-xs font-black p-1.5 focus:ring-0 outline-none text-slate-700 dark:text-slate-200"
              />
            </div>
            <div className="flex items-center px-4 gap-2 group">
              <span className="text-[10px] font-black text-slate-300">ATÉ</span>
              <input
                type="datetime-local"
                lang="pt-BR"
                value={rangeTo}
                onChange={e => setRangeTo(e.target.value)}
                className="bg-transparent border-none text-xs font-black p-1.5 focus:ring-0 outline-none text-slate-700 dark:text-slate-200"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50/50 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/20 to-transparent pointer-events-none" />

      {/* Sidebar Navigation - Premium Glass */}
      <aside className="w-80 bg-white/40 backdrop-blur-xl border-r border-slate-100/60 flex flex-col p-6 z-20 overflow-y-auto custom-scrollbar">
        <div className="mb-10 pl-2">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <BarChart3 size={18} />
            </div>
            <span className="font-black text-lg tracking-tight text-slate-800">Relatórios</span>
          </div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-0.5">BI & Inteligência</div>
        </div>

        <div className="space-y-10">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-3">
              <h5 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 pl-4">{group.title}</h5>
              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${isActive
                        ? 'bg-white text-indigo-600 shadow-premium border border-white/60 translate-x-1'
                        : 'text-slate-500 hover:bg-white/50 hover:text-slate-800'
                        }`}
                    >
                      <Icon size={18} className={isActive ? 'text-indigo-600' : 'opacity-70'} />
                      {item.label}
                      {isActive && <ChevronRight size={14} className="ml-auto animate-in slide-in-from-left-2 duration-300" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto pt-10 border-t border-slate-100/40">
          <div className="p-4 bg-white/40 backdrop-blur-sm rounded-2xl border border-white/60 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-2 text-center">Relatorios de BI</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-8 xl:px-12 pb-12 z-10 custom-scrollbar">
        {renderHeader()}

        <div className="animate-in fade-in zoom-in-95 duration-700">
          {/* {activeTab === 'realtime_dashboard' && renderRealtimeDashboard()} */}
          {activeTab === 'business_events' && renderBusinessEvents()}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <div className="space-y-1">
                  <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-widest">Rastreabilidade</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Lista detalhada de todas as interações e trocas de mensagens no sistema</p>
                </div>
              </div>
              <div className="p-5 bg-indigo-50/30 rounded-2xl border border-indigo-100 flex flex-wrap gap-6 items-end mb-8">
                <div className="space-y-1.5 flex-1 min-w-[280px]">
                  <label className="text-xs font-bold text-indigo-600 uppercase tracking-tighter">Filtrar por Fluxo</label>
                  <select
                    value={flowId}
                    onChange={e => setFlowId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-indigo-200 bg-white text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-50 transition-all outline-none"
                  >
                    <option value="">Selecione para filtrar o histórico...</option>
                    {flowsLookup.map(f => (
                      <option key={f._id} value={f._id}>{f.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 w-[200px]">
                  <label className="text-xs font-bold text-indigo-600 uppercase tracking-tighter">Status da Sessão</label>
                  <select
                    value={historyStatus}
                    onChange={e => setHistoryStatus(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-indigo-200 bg-white text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-50 transition-all outline-none"
                  >
                    <option value="CLOSED">Encerradas (Histórico)</option>
                    <option value="BOT">Ativas no Chatbot</option>
                    <option value="ACTIVE">Todas Ativas</option>
                    <option value="ALL">Todas (Histórico Completo)</option>

                  </select>
                </div>
              </div>
              <TraceabilityView flowId={flowId} from={rangeFrom} to={rangeTo} status={historyStatus} />
            </div>
          )}

          {activeTab === 'unanswered' && renderUnanswered()}
          {activeTab === 'funnel' && renderFunnel()}
          {(activeTab as any) === 'campaign' && renderCampaign()}
          {(activeTab as any) === 'session_volume' && renderGenericTrendChart(sessionVolumeQ, 'Volume de Sessões', 'Evolução temporal da criação de novas sessões segmentadas por canal', 'volume_sessoes.csv', 'bar')}
          {(activeTab as any) === 'message_volume' && renderGenericTrendChart(messageVolumeQ, 'Volume de Mensagens', 'Métrica de tráfego total de entrada e saída processado', 'volume_mensagens.csv', 'area')}
          {(activeTab as any) === 'top_flows' && renderGenericTrendChart(topFlowsQ, 'Fluxos Populares', 'Ranking dos fluxos com maior número de inicializações', 'top_flows.csv', 'bar')}
          {(activeTab as any) === 'top_users' && renderGenericTrendChart(topUsersQ, 'Top Usuários', 'Usuários com maior número de interações e sessões', 'top_users.csv', 'bar')}
          {activeTab === 'busiest_hours' && renderBusiestHoursChart()}
          
          {activeTab === 'operator_sessions' && (
            <OperatorSessionsView 
              operators={operatorsLookup} 
              from={rangeFrom} 
              to={rangeTo} 
              organizationId={orgId || (operatorsLookup[0] as any)?.organizationId} 
              onViewTranscript={(sid) => {
                setSelectedSessionId(sid);
              }}
            />
          )}

          {activeTab === 'activity_log' && (
            <ActivityLogView 
              operators={operatorsLookup} 
              from={rangeFrom} 
              to={rangeTo} 
              organizationId={orgId || (operatorsLookup[0] as any)?.organizationId}
            />
          )}
        </div>

        {/* Transcript Modal (Shared for Unanswered Sessions) */}
        {selectedSessionId && (activeTab === 'unanswered' || activeTab === 'operator_sessions') && createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedSessionId(null)} />
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl h-full max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200 relative z-10">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600">
                    <MessageSquare size={20} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest text-[10px]">Transcrição da Sessão</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-slate-400 font-mono tracking-tight">{selectedSessionId}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedSessionId(null)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30 dark:bg-slate-950/40 custom-scrollbar">
                {transcriptQ.isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[10px] font-bold uppercase tracking-widest">Carregando...</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {transcriptQ.data?.messages.map((m: any, i: number) => {
                      const isUser = m.direction === 'IN';
                      const isOperator = m.direction === 'OUT' && (m.metadata?.operatorId || m.metadata?.internalFrom === 'operator');
                      const senderLabel = isUser ? 'Usuário' : (isOperator ? 'Operador' : 'Bot');
                      const messageText = isUser || isOperator ? (m.content.text || m.content.content) : (m.content.content || m.content.text);

                      return (
                        <div key={i} className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}>
                          <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${isUser
                            ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700'
                            : (isOperator ? 'bg-indigo-600 text-white' : 'bg-blue-600 text-white')
                            }`}>
                            <div className={`text-[8px] font-black uppercase tracking-widest mb-1 ${isUser ? 'text-slate-400' : 'text-blue-100/70'}`}>
                              {senderLabel}
                            </div>
                            <div className="text-sm leading-relaxed">{messageText}</div>
                          </div>
                          <div className="mt-1 px-1 text-[9px] font-medium text-slate-400">
                            {new Date(m.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
      </main>

    </div>
  );
}
