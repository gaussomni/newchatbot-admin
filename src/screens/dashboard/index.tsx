import { 
  Users, 
  MessageSquare, 
  Clock, 
  Bot, 
  Zap, 
  TrendingUp,
  AlertCircle,
  RefreshCw,
  UserCheck
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { Link, useParams } from 'react-router';
import useOrg from '../../hooks/useOrg';
import useDashboard from '../../hooks/useDashboard';

export default function DashboardScreen() {
  const { orgId } = useParams();
  const { orgName } = useOrg();
  const { 
    loading, 
    error, 
    trafficData, 
    channelData, 
    stats,
    operators,
    refresh
  } = useDashboard(orgId);

  const tmaTargetSeconds = 6 * 60; // 6 minutes
  const isTmaGood = stats.responseTimeSeconds <= tmaTargetSeconds;

  if (error) {
    return (
      <div className="p-12 h-[70vh] flex flex-col items-center justify-center text-center glass-card mt-6">
        <div className="p-6 bg-rose-50 rounded-full text-rose-500 mb-6 shadow-sm shadow-rose-100">
          <AlertCircle size={64} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Ops! Algo deu errado</h2>
        <p className="text-slate-500 mt-3 max-w-md font-medium">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-8 px-8 py-3 bg-indigo-600 text-white font-semibold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Visão Geral</h1>
          <p className="text-slate-500 font-medium text-sm flex items-center gap-2">
            Monitoramento inteligente para <span className="text-indigo-600 font-bold">{orgName || 'sua organização'}</span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => refresh()}
            className="p-3 text-slate-400 hover:text-indigo-600 glass-card !rounded-xl !p-2 transition-all duration-300 active:scale-95"
            title="Atualizar agora"
          >
            <RefreshCw size={22} className={loading ? "animate-spin" : ""} />
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-2xl text-[11px] font-bold uppercase tracking-wider border border-emerald-100/50 shadow-sm shadow-emerald-50">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-sm shadow-emerald-300" />
            Live Dashboard
          </div>
        </div>
      </div>

      {/* Glass KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Atendimentos Ativos" 
          value={loading ? undefined : stats.activeTotal.toLocaleString()} 
          subtitle={`${stats.activeBot} no Bot / ${stats.activeHuman} Humano`}
          icon={<Users className="text-indigo-500" size={24} />} 
          loading={loading}
          color="indigo"
        />
        <StatCard 
          title="Mensagens Hoje" 
          value={loading ? undefined : stats.totalMessages.toLocaleString()} 
          change="+8.4%" 
          positive={true} 
          icon={<MessageSquare className="text-purple-500" size={24} />} 
          loading={loading}
          color="purple"
        />
        <StatCard 
          title="Retenção de IA" 
          value={loading ? undefined : `${stats.retentionRate.toFixed(1)}%`} 
          subtitle="Casos resolvidos pelo bot"
          icon={<Bot className="text-emerald-500" size={24} />} 
          loading={loading}
          color="emerald"
        />
        <StatCard 
          title="Tempo Médio (TMA)" 
          value={loading ? undefined : stats.responseTime} 
          change={isTmaGood ? "Excelente" : "Atenção"} 
          positive={isTmaGood} 
          subtitle="Meta do canal: < 6 min"
          icon={<Clock className={isTmaGood ? "text-emerald-500" : "text-rose-500"} size={24} />} 
          loading={loading}
          color={isTmaGood ? "emerald" : "rose"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Advanced Traffic Chart */}
        <div className="lg:col-span-2 glass-card p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp size={20} className="text-indigo-500" />
                Performance de Tráfego
              </h3>
              <p className="text-xs text-slate-400 font-medium">Volume sincronizado a cada 5 minutos</p>
            </div>
            <div className="flex gap-6 text-[10px] font-bold uppercase tracking-widest">
              <span className="flex items-center gap-2 transition-opacity hover:opacity-70 cursor-default">
                <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-200" />
                Bots
              </span>
              <span className="flex items-center gap-2 transition-opacity hover:opacity-70 cursor-default">
                <span className="w-2.5 h-2.5 bg-orange-400 rounded-full shadow-lg shadow-orange-200" />
                Humanos
              </span>
            </div>
          </div>
          <div className="h-80 w-full pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="colorBot" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorHuman" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fb923c" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#fb923c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 500}} 
                  interval={2}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} 
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '20px', 
                    border: 'none', 
                    boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
                    padding: '12px 16px',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(8px)'
                  }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="bot" 
                  stroke="#6366f1" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorBot)" 
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#6366f1' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="human" 
                  stroke="#fb923c" 
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorHuman)"
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#fb923c' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team Engagement Panel */}
        <div className="glass-card p-8 flex flex-col">
          <h3 className="font-bold text-slate-800 mb-8 flex items-center gap-2">
            <UserCheck size={20} className="text-emerald-500" />
            Engajamento da Equipe
          </h3>
          <div className="flex-1 space-y-6 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
            {operators.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 text-sm text-center py-12">
                <div className="p-4 bg-slate-50 rounded-full mb-4">
                  <Users size={32} className="opacity-40 text-slate-400" />
                </div>
                Nenhum operador<br />ativo no momento
              </div>
            ) : (
              operators.map(op => (
                <div key={op._id} className="group cursor-default">
                  <div className="flex justify-between text-xs font-bold mb-1.5 transition-colors group-hover:text-indigo-600">
                    <span className="text-slate-600 truncate max-w-[150px]">{op.name}</span>
                    <span className="text-slate-400">{op.count} atendimentos</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-50 shadow-inner">
                    <div 
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-1000 ease-out shadow-sm" 
                      style={{ width: `${Math.min(100, (op.count / 10) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="mt-8 pt-8 border-t border-slate-100/60">
             <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider mb-4">
                <span className="text-slate-400">Top Canais</span>
                <Link to={`/channels/${orgId}`} className="text-indigo-600 hover:text-indigo-800 transition-colors">Configurar</Link>
             </div>
             <div className="flex gap-3">
                {channelData.slice(0, 3).map(c => (
                  <div key={c.name} className="flex-1 p-3 rounded-2xl bg-white/50 border border-white/80 shadow-sm flex flex-col items-center gap-1 hover:scale-105 transition-transform">
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{c.name}</span>
                    <span className="text-sm font-bold text-slate-700">{c.value}%</span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <ActionCard 
          title="Fila de Espera" 
          description="Monitore conversas aguardando interação humana direta."
          link={`/inbox/${orgId}`}
          color="bg-orange-50/50"
          accent="bg-orange-500"
          icon={<Clock className="text-orange-600" size={28} />}
        />
        <ActionCard 
          title="Campanhas Ativas" 
          description="Gerencie seus disparos em massa e analise resultados."
          link={`/campaigns/${orgId}`}
          color="bg-emerald-50/50"
          accent="bg-emerald-500"
          icon={<Zap className="text-emerald-600" size={28} />}
        />
        <ActionCard 
          title="Logs de Sistema" 
          description="Acesso total à rastreabilidade de eventos e auditoria."
          link={`/audit-logs`}
          color="bg-indigo-50/50"
          accent="bg-indigo-500"
          icon={<TrendingUp className="text-indigo-600" size={28} />}
        />
      </div>
    </div>
  );
}

function StatCard({ title, value, change, positive, subtitle, icon, loading, color }: any) {
  const colorMap: any = {
    indigo: 'bg-indigo-50 shadow-indigo-100 text-indigo-500',
    purple: 'bg-purple-50 shadow-purple-100 text-purple-500',
    emerald: 'bg-emerald-50 shadow-emerald-100 text-emerald-500',
    rose: 'bg-rose-50 shadow-rose-100 text-rose-500',
  };

  return (
    <div className="glass-card p-8 group transition-all duration-300 hover:scale-[1.02] hover:shadow-xl active:scale-95">
      <div className="flex justify-between items-start mb-6">
        <div className={`p-3 rounded-2xl shadow-lg border border-white ${colorMap[color] || colorMap.indigo}`}>
          {icon}
        </div>
        {!loading && change && (
          <span className={`text-[10px] font-black px-3 py-1.5 rounded-full tracking-wider uppercase border ${positive ? 'bg-emerald-50 text-emerald-600 border-emerald-100/50' : 'bg-rose-50 text-rose-600 border-rose-100/50'}`}>
            {change}
          </span>
        )}
      </div>
      <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em] mb-1.5">{title}</h3>
      {loading ? (
        <div className="space-y-3">
          <div className="h-8 w-24 bg-slate-100 animate-pulse rounded-xl"></div>
          <div className="h-3 w-40 bg-slate-50 animate-pulse rounded-lg"></div>
        </div>
      ) : (
        <>
          <p className="text-3xl font-black text-slate-800 tracking-tight">{value}</p>
          {subtitle && <p className="text-[11px] text-slate-400 mt-2 font-semibold tracking-tighter">{subtitle}</p>}
        </>
      )}
    </div>
  );
}

function ActionCard({ title, description, link, color, accent, icon }: any) {
  return (
    <Link 
      to={link}
      className={`glass-card p-8 border-transparent hover:border-indigo-100/50 transition-all duration-300 group relative overflow-hidden flex flex-col h-full`}
    >
      <div className="absolute top-0 right-0 w-1.5 h-full opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-500" />
      <div className="relative z-10 flex flex-col h-full">
        <div className={`mb-6 p-4 rounded-2xl w-fit shadow-sm border border-white ${color} transition-transform duration-500 group-hover:rotate-12`}>
          {icon}
        </div>
        <h3 className="text-lg font-bold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors uppercase leading-tight mb-2">{title}</h3>
        <p className="text-sm text-slate-400 font-medium leading-relaxed mb-6">{description}</p>
        <div className="mt-auto flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 group-hover:text-indigo-500 transition-colors">
          Gerenciar Painel <TrendingUp size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </div>
      </div>
      <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:opacity-[0.07] transition-all duration-700 -rotate-12 scale-150 group-hover:scale-110">
        {icon}
      </div>
    </Link>
  );
}
