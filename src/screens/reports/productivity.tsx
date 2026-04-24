import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { 
  Clock, 
  MessageSquare, 
  TrendingUp, 
  Activity,
  Award,
  BarChart3,
  RefreshCw,
  Search,
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useState } from 'react';
import http from '../../libs/http';

type TOperatorProductivity = {
  _id: string;
  name: string;
  totalSessions: number;
  availableTime: number; // in ms
  tma: number; // in ms
  sessionsPerHour: { hour: number; count: number }[];
};

export default function OperatorProductivityScreen() {
  const { orgId } = useParams();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: productivity, isLoading } = useQuery({
    queryKey: ['operator-productivity', orgId],
    queryFn: async () => {
      const response = await http.get<TOperatorProductivity[]>(`/livechat/reports/productivity?organizationId=${orgId}`);
      return response.data;
    },
    enabled: !!orgId,
    refetchInterval: 30000,
  });

  const formatDuration = (ms: number) => {
    if (!ms) return '0h 0m';
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    return `${hours}h ${minutes}m`;
  };

  const formatTMA = (ms: number) => {
    if (!ms) return '0s';
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor(ms / (1000 * 60));
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  };

  const calculateScore = (op: TOperatorProductivity) => {
    if (!op.availableTime) return 0;
    const hours = op.availableTime / (1000 * 60 * 60);
    return (op.totalSessions / hours).toFixed(1);
  };

  const filteredData = productivity?.filter(op => 
    op.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => b.totalSessions - a.totalSessions);

  const bestOperator = filteredData?.[0];

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-lg">
                <TrendingUp size={20} />
             </div>
             <h1 className="text-3xl font-black text-slate-900 tracking-tight">Produtividade de Operadores</h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Monitoramento de eficiência e tempo de disponibilidade individual.</p>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Buscar operador..."
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
              <RefreshCw size={14} className="text-slate-300 animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-nowrap">Ao Vivo (30s)</span>
           </div>
        </div>
      </header>

      {/* Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 bg-gradient-to-br from-emerald-600 to-teal-700 p-8 rounded-[2rem] text-white shadow-xl shadow-emerald-200/50 flex flex-col justify-between overflow-hidden relative group">
           <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <Award size={160} />
           </div>
           <div className="space-y-2 relative z-10">
              <p className="text-emerald-100 text-[10px] font-black uppercase tracking-widest">Destaque do Dia</p>
              <h3 className="text-2xl font-black">{bestOperator?.name || '---'}</h3>
              <div className="flex items-center gap-2 text-emerald-100/80 text-sm font-medium">
                 <Activity size={14} />
                 <span>Maior volume de sessões</span>
              </div>
           </div>
           <div className="mt-8 relative z-10">
              <div className="text-5xl font-black">{bestOperator?.totalSessions || 0}</div>
              <p className="text-emerald-100/60 text-[10px] font-bold uppercase tracking-tighter">Sessões concluídas</p>
           </div>
        </div>

        <div className="lg:col-span-3 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
           <div className="flex items-center justify-between">
              <h3 className="font-black text-xs text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <BarChart3 size={16} className="text-emerald-500" />
                 Volume por Operador (Total)
              </h3>
           </div>
           <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={filteredData?.slice(0, 10)}>
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                      hide
                    />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }}
                    />
                    <Bar dataKey="totalSessions" radius={[6, 6, 6, 6]} barSize={40}>
                       {filteredData?.map((_, index) => (
                         <Cell key={`cell-${index}`} fill={index === 0 ? '#059669' : '#10b981'} fillOpacity={1 - (index * 0.1)} />
                       ))}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Productivity Table */}
      <section className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
         <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-black text-slate-800 uppercase tracking-[0.1em] text-xs">Métricas de Produtividade</h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Período: Últimas 24 horas</span>
         </div>
         
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="border-b border-slate-50">
                     <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Operador</th>
                     <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sessões Totais</th>
                     <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-nowrap">Tempo Disponível</th>
                     <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">TMA</th>
                     <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sessões/Hora</th>
                     <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Score</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {isLoading ? (
                    <tr><td colSpan={6} className="p-20 text-center animate-pulse text-slate-300 font-bold tracking-widest uppercase">Processando logs de atividade...</td></tr>
                  ) : filteredData?.map((op) => (
                    <tr key={op._id} className="hover:bg-slate-50/50 transition-colors group">
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                             <div className="w-9 h-9 bg-emerald-50 rounded-full flex items-center justify-center font-black text-emerald-600 border border-emerald-100">
                                {op.name.charAt(0)}
                             </div>
                             <span className="font-bold text-slate-700">{op.name}</span>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-2">
                             <MessageSquare size={14} className="text-slate-300" />
                             <span className="font-black text-slate-900">{op.totalSessions}</span>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-2">
                             <Clock size={14} className="text-slate-300" />
                             <span className="font-bold text-slate-600">{formatDuration(op.availableTime)}</span>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <span className="font-bold text-slate-600">{formatTMA(op.tma)}</span>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex flex-col gap-1 w-32">
                             <div className="flex justify-between items-center text-[10px]">
                                <span className="font-bold text-slate-400">{calculateScore(op)}/h</span>
                             </div>
                             <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-emerald-500 rounded-full" 
                                  style={{ width: `${Math.min(100, (Number(calculateScore(op)) / 20) * 100)}%` }} 
                                />
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-black inline-flex items-center gap-1.5 border border-emerald-100">
                             <Activity size={12} />
                             {(Number(calculateScore(op)) * 10).toFixed(0)} pts
                          </div>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </section>
    </div>
  );
}
