import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { 
  Headphones, 
  BarChart2, 
  MessageSquare, 
  Users, 
  Activity,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import http from '../../libs/http';

type TQueueStat = {
  _id: string;
  name: string;
  totalSessions: number;
  activeSessions: number;
  tma: number; // in ms
  operatorCount: number;
  sessionsPerHour: { hour: number; count: number }[];
};

export default function QueueReportScreen() {
  const { orgId } = useParams();

  const { data: queues, isLoading } = useQuery({
    queryKey: ['queue-report', orgId],
    queryFn: async () => {
      const response = await http.get<TQueueStat[]>(`/livechat/reports/queues?organizationId=${orgId}`);
      return response.data;
    },
    enabled: !!orgId,
    refetchInterval: 30000,
  });

  const formatTMA = (ms: number) => {
    if (!ms) return '0s';
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor(ms / (1000 * 60));
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  };

  const totalSessionsAllQueues = queues?.reduce((acc, q) => acc + q.totalSessions, 0) || 0;
  const totalActiveSessions = queues?.reduce((acc, q) => acc + q.activeSessions, 0) || 0;

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg">
                <Headphones size={20} />
             </div>
             <h1 className="text-3xl font-black text-slate-900 tracking-tight">Performance de Filas</h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Análise de produtividade e volume por fila de atendimento.</p>
        </div>
        
        <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
           <RefreshCw size={14} className="text-slate-300 animate-spin" />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dados ao vivo (30s)</span>
        </div>
      </header>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-start">
          <div className="space-y-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl w-fit"><MessageSquare size={24} /></div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total de Atendimentos</p>
              <h2 className="text-4xl font-black text-slate-900 mt-1">{totalSessionsAllQueues}</h2>
            </div>
          </div>
          <div className="flex items-center gap-1 text-emerald-500 font-bold text-xs bg-emerald-50 px-2 py-1 rounded-full">
            <ArrowUpRight size={14} /> <span>Histórico Total</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-start">
          <div className="space-y-4">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl w-fit"><Activity size={24} /></div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Sessões Ativas Agora</p>
              <h2 className="text-4xl font-black text-slate-900 mt-1">{totalActiveSessions}</h2>
            </div>
          </div>
          <div className="px-3 py-1 bg-rose-50 text-rose-600 rounded-full animate-pulse text-[10px] font-black uppercase tracking-widest">Real-time</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-start">
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-fit"><Users size={24} /></div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Capacidade Total</p>
              <h2 className="text-4xl font-black text-slate-900 mt-1">{queues?.reduce((acc, q) => acc + q.operatorCount, 0) || 0}</h2>
            </div>
          </div>
          <p className="text-[10px] font-bold text-slate-400 mt-auto uppercase tracking-tighter">Operadores Vinculados</p>
        </div>
      </div>

      {/* Main Content: Queues Table and charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Queues List */}
        <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden h-fit">
           <div className="p-6 border-b border-slate-50 bg-slate-50/50">
              <h3 className="font-black text-slate-800 uppercase tracking-[0.1em] text-xs">Desempenho por Fila</h3>
           </div>
           
           <div className="divide-y divide-slate-50">
              {isLoading ? (
                <div className="p-20 text-center animate-pulse text-slate-300 font-bold">Carregando métricas...</div>
              ) : queues?.map((queue) => (
                <div key={queue._id} className="p-6 hover:bg-slate-50/50 transition-colors group">
                   <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-white border-2 border-slate-100 rounded-xl flex items-center justify-center font-black text-indigo-600 shadow-sm">
                            {queue.name.charAt(0)}
                         </div>
                         <h4 className="font-black text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">{queue.name}</h4>
                      </div>
                      <div className="flex items-center gap-4">
                         <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">TMA</p>
                            <p className="text-sm font-black text-indigo-600">{formatTMA(queue.tma)}</p>
                         </div>
                         <div className="text-right border-l pl-4 border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Operadores</p>
                            <p className="text-sm font-black text-slate-900">{queue.operatorCount}</p>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <div className="flex justify-between items-end">
                         <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ocupação da Fila (Ativas)</span>
                         <span className="text-xs font-black text-slate-900">{queue.activeSessions} / {queue.totalSessions}</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-indigo-500 rounded-full transition-all duration-1000" 
                           style={{ width: `${Math.min(100, (queue.activeSessions / (queue.totalSessions || 1)) * 100)}%` }} 
                         />
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </section>

        {/* Hourly Chart of first queue or aggregate */}
        <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
           <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-800 uppercase tracking-widest flex items-center gap-2">
                 <BarChart2 size={16} className="text-indigo-500" />
                 Volume de Atendimento (24h)
              </h3>
           </div>

           <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={queues?.[0]?.sessionsPerHour || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                  <XAxis 
                    dataKey="hour" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                    tickFormatter={(h) => `${h}h`}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
           </div>
        </section>
      </div>
    </div>
  );
}
