import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  Search,
  RefreshCw,
  Clock,
  Monitor,
  Globe,
  Shield,
  Activity,
  ChevronRight,
  UserCheck,
  UserMinus,
  Timer,
  X
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import http from '../../libs/http';
import useAuth from '../../hooks/useAuth';
import { getPauseReasonsService } from '../../services/pause-reasons.service';

type TOperatorStat = {
  _id: string;
  name: string;
  email: string;
  status: 'ONLINE' | 'PAUSED' | 'OFFLINE';
  lastLoginAt: string | null;
  lastStatusUpdateAt: string | null;
  activeSessions: number;
  ip: string;
  userAgent: string;
  statusDuration: number;
  currentPauseReason?: string;
  currentPauseExpiry?: string | null;
};

export default function OperatorReportScreen() {
  const { orgId } = useParams();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [operatorToPause, setOperatorToPause] = useState<TOperatorStat | null>(null);

  console.log('OperatorReportScreen Rendering. orgId:', orgId);

  console.log('DEBUG: orgId from useParams:', orgId);

  const { data: pauseReasons, status, fetchStatus, error } = useQuery({
    queryKey: ['pause-reasons-diagnostic', orgId],
    queryFn: async () => {
      console.log('DEBUG: queryFn triggered for org:', orgId);
      try {
        const response = await http.get(`pause-reasons?organizationId=${orgId}`);
        console.log('DEBUG: API Success. Data:', response.data);
        return response.data;
      } catch (err) {
        console.error('DEBUG: API Error:', err);
        throw err;
      }
    },
    enabled: true, // Forçar para teste
  });

  console.log('DEBUG: Query State:', { status, fetchStatus, hasData: !!pauseReasons, error });

  const handleStatusChange = async (targetUserId: string, newStatus: string, reason?: string) => {
    try {
      const chatApiUrl = import.meta.env.PUBLIC_CHAT_API || 'http://localhost:5002';
      const socket = io(`${chatApiUrl}/livechat`, { transports: ['websocket'] });

      socket.on('connect', () => {
        socket.emit('forceSetStatus', {
          supervisorId: user?.id || (user as any)?._id,
          targetUserId,
          status: newStatus,
          organizationId: orgId,
          reason
        });

        console.log('Status atualizado com sucesso!');
        setOperatorToPause(null);
        setTimeout(() => socket.disconnect(), 1000);
      });

      socket.on('error', (err: any) => {
        alert('Erro ao atualizar status');
        socket.disconnect();
      });
    } catch (error) {
      alert('Ocorreu um erro inesperado');
    }
  };

  const { data: operators, isLoading } = useQuery({
    queryKey: ['operator-report', orgId],
    queryFn: async () => {
      const response = await http.get<TOperatorStat[]>(`livechat/reports/operators?organizationId=${orgId}`);
      return response.data;
    },
    enabled: !!orgId,
    refetchInterval: autoRefresh ? 10000 : false, // Cada 10s
  });

  const filteredOperators = operators?.filter((op: TOperatorStat) =>
    op.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const formatDuration = (ms: number, isCountdown = false) => {
    const isNegative = ms < 0;
    const absMs = Math.abs(ms);
    const seconds = Math.floor((absMs / 1000) % 60);
    const minutes = Math.floor((absMs / (1000 * 60)) % 60);
    const hours = Math.floor(absMs / (1000 * 60 * 60));

    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);

    return `${isNegative ? '-' : ''}${parts.join(' ')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ONLINE': return 'bg-emerald-500';
      case 'PAUSED': return 'bg-amber-500';
      default: return 'bg-slate-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ONLINE': return 'Disponível';
      case 'PAUSED': return 'Em Pausa';
      default: return 'Offline';
    }
  };

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-12 relative overflow-hidden">
      {/* Ambient backgrounds */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/20 blur-[120px] rounded-full -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-50/20 blur-[120px] rounded-full -z-10" />

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
              <Shield size={24} />
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
              Status dos Operadores
            </h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Monitoramento em tempo real da produtividade e disponibilidade da equipe.</p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${autoRefresh
                ? 'bg-indigo-50 text-indigo-600 shadow-sm border border-indigo-100'
                : 'bg-slate-50 text-slate-400 border border-slate-100'
              }`}
          >
            <RefreshCw size={16} className={autoRefresh ? 'animate-spin' : ''} />
            {autoRefresh ? 'Auto-Update Ativo' : 'Auto-Update Off'}
          </button>

          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input
              type="text"
              placeholder="Buscar operador..."
              className="bg-white border border-slate-100 pl-12 pr-6 py-4 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-sm w-[300px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="glass-card p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Users size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Equipe</p>
            <h3 className="text-2xl font-black text-slate-900">{operators?.length || 0}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <UserCheck size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Disponíveis</p>
            <h3 className="text-2xl font-black text-slate-900">{operators?.filter(op => op.status === 'ONLINE').length || 0}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <Timer size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Em Pausa</p>
            <h3 className="text-2xl font-black text-slate-900">{operators?.filter(op => op.status === 'PAUSED').length || 0}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center">
            <UserMinus size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Desconectados</p>
            <h3 className="text-2xl font-black text-slate-900">{operators?.filter(op => op.status === 'OFFLINE').length || 0}</h3>
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden animate-in fade-in duration-1000">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Operador</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Última Atualização</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Tempo no Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Sessões</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Conexão</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-8 py-6 h-20 bg-slate-50/20" />
                  </tr>
                ))
              ) : filteredOperators.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center text-slate-400 font-medium">Nenhum operador encontrado.</td>
                </tr>
              ) : filteredOperators.map((op: TOperatorStat) => {
                const isPaused = op.status === 'PAUSED';
                const hasExpiry = !!op.currentPauseExpiry;
                const expiryTime = hasExpiry ? new Date(op.currentPauseExpiry!).getTime() : 0;
                const isOverdue = isPaused && hasExpiry && expiryTime < Date.now();
                const displayDuration = isPaused && hasExpiry ? expiryTime - Date.now() : op.statusDuration;

                return (
                  <tr
                    key={op._id}
                    className={`group transition-all duration-500 ${isOverdue
                        ? 'bg-rose-50/70 hover:bg-rose-100/80 animate-in fade-in'
                        : 'hover:bg-slate-50/50'
                      }`}
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 bg-white border-2 rounded-xl flex items-center justify-center font-black shadow-sm transition-transform group-hover:scale-110 ${isOverdue ? 'border-rose-200 text-rose-600' : 'border-slate-100 text-indigo-600'
                          }`}>
                          {op.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{op.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{op.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <select
                          className={`text-xs font-black uppercase tracking-widest bg-transparent border-none focus:ring-0 cursor-pointer ${op.status === 'ONLINE' ? 'text-emerald-600' :
                              op.status === 'PAUSED' ? 'text-amber-600' : 'text-slate-400'
                            }`}
                          value={op.status}
                          onChange={(e) => {
                            if (e.target.value === 'PAUSED') {
                              setOperatorToPause(op);
                            } else {
                              handleStatusChange(op._id, e.target.value as any);
                            }
                          }}
                        >
                          <option value="ONLINE">Disponível</option>
                          <option value="PAUSED">Em Pausa</option>
                          <option value="OFFLINE">Offline</option>
                        </select>
                        <span className={`w-2 h-2 rounded-full ${getStatusColor(op.status)} shadow-lg shadow-current/20`} />
                        {isPaused && op.currentPauseReason && (
                          <span className="text-[10px] font-black bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-100 uppercase tracking-tighter">
                            {op.currentPauseReason}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Clock size={16} />
                        <span className="text-xs font-bold">
                          {op.lastLoginAt ? new Date(op.lastLoginAt).toLocaleTimeString() : 'Nunca'}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`px-4 py-2 rounded-xl inline-flex items-center gap-2 border font-black tabular-nums transition-colors ${isOverdue
                          ? 'bg-rose-50 text-rose-600 border-rose-100 animate-pulse'
                          : 'bg-indigo-50/50 text-indigo-600 border-indigo-100/50'
                        }`}>
                        <Activity size={14} />
                        <span className="text-xs">{formatDuration(displayDuration, isPaused && hasExpiry)}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-black text-xs ${op.activeSessions > 5 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-900 border border-slate-100'
                        }`}>
                        {op.activeSessions}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                          <Globe size={12} />
                          <span>{op.ip}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 truncate max-w-[150px]" title={op.userAgent}>
                          <Monitor size={12} />
                          <span className="truncate">{op.userAgent}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-sm opacity-0 group-hover:opacity-100">
                        <ChevronRight size={20} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pause Reason Selection Modal */}
      {operatorToPause && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[999] p-8 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl overflow-hidden border border-white/40 animate-in zoom-in-95 duration-500 flex flex-col">
            <div className="p-8 border-b border-slate-100/50 flex justify-between items-start">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-amber-600 mb-1">
                  <Timer size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Colocar em Pausa</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tighter">
                  {operatorToPause.name}
                </h2>
              </div>
              <button
                onClick={() => setOperatorToPause(null)}
                className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 text-center">
                Selecione o motivo da pausa
              </p>

              {pauseReasons && pauseReasons.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {pauseReasons.map((reason) => (
                    <button
                      key={reason._id}
                      onClick={() => handleStatusChange(operatorToPause._id, 'PAUSED', reason.name)}
                      className="flex items-center justify-between p-5 bg-slate-50 hover:bg-amber-50 hover:border-amber-200 border border-slate-100 rounded-3xl transition-all group"
                    >
                      <div className="flex flex-col items-start gap-1">
                        <span className="text-sm font-black text-slate-800 group-hover:text-amber-600 transition-colors">
                          {reason.name}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <Clock size={10} />
                          Duração: {reason.duration} min
                        </span>
                      </div>
                      <ChevronRight size={20} className="text-slate-300 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                    <Timer size={32} />
                  </div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                    Nenhum motivo de pausa cadastrado para esta organização.
                  </p>
                </div>
              )}
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-100">
              <button
                onClick={() => setOperatorToPause(null)}
                className="w-full text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors py-2"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
