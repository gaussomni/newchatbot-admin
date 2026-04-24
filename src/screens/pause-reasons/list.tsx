import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Clock, 
  X, 
  Check, 
  Save, 
  Coffee,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronRight,
  ListFilter,
  Search
} from 'lucide-react';
import { getPauseReasonsService } from '../../services/pause-reasons.service';
import { getQueuesService } from '../../services/flows/queues.service';

export default function PauseReasonsScreen() {
  const { orgId } = useParams();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 9;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReason, setEditingReason] = useState<any | null>(null);
  const [queueSearch, setQueueSearch] = useState('');
  const [queuePage, setQueuePage] = useState(1);
  const queueLimit = 6;

  const service = getPauseReasonsService(orgId as string);

  const { data: reasonsRes, isLoading } = useQuery({
    queryKey: ['pause-reasons', orgId],
    queryFn: () => service.findAll(),
    enabled: !!orgId,
  });

  const reasons = reasonsRes?.data || [];

  const { data: queuesRes } = useQuery({
    queryKey: ['queues', orgId, 'lookup', queueSearch, queuePage],
    queryFn: () => getQueuesService(orgId as string, queuePage, queueLimit, queueSearch),
    enabled: !!orgId && isModalOpen,
  });

  useEffect(() => {
    setQueuePage(1);
  }, [queueSearch]);

  const queueMeta = queuesRes?.meta;

  const queues = queuesRes?.data || [];

  const createMutation = useMutation({
    mutationFn: service.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pause-reasons', orgId] });
      setIsModalOpen(false);
      setEditingReason(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => service.update(editingReason?._id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pause-reasons', orgId] });
      setIsModalOpen(false);
      setEditingReason(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: service.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pause-reasons', orgId] });
    },
  });

  const handleSave = () => {
    if (!editingReason?.name || !editingReason?.duration) return;
    const payload = {
      ...editingReason,
      organizationId: orgId,
    };

    if (editingReason._id) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const toggleQueue = (queueId: string) => {
    const currentQueues = (editingReason?.queues || []).map((q: any) => 
      typeof q === 'object' ? q._id : q
    );
    const exists = currentQueues.includes(queueId);
    
    if (exists) {
      setEditingReason({
        ...editingReason,
        queues: currentQueues.filter((id: string) => id !== queueId)
      });
    } else {
      setEditingReason({
        ...editingReason,
        queues: [...currentQueues, queueId]
      });
    }
  };

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-50/20 blur-[120px] rounded-full -z-10" />

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-amber-500 text-white rounded-2xl shadow-lg shadow-amber-100">
                <Coffee size={24} />
             </div>
             <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                Motivos de Pausa
             </h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Gerencie os tipos de pausas e suas durações automáticas.</p>
        </div>
        
        <button
          onClick={() => {
            setEditingReason({ name: '', duration: 15, description: '', queues: [], isActive: true });
            setIsModalOpen(true);
          }}
          className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-2xl shadow-lg shadow-amber-100 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 text-xs font-black uppercase tracking-widest"
        >
          <Plus size={20} />
          Novo Motivo
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
             <div key={i} className="bg-white rounded-[32px] p-8 h-64 animate-pulse bg-slate-100/30 border border-slate-100" />
          ))
        ) : (
          reasons?.map((reason: any, index: number) => (
            <div 
              key={reason._id} 
              className="bg-white rounded-[32px] border border-slate-100 group hover:shadow-2xl hover:shadow-amber-100/40 transition-all duration-500 animate-in fade-in zoom-in-95"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className={`p-4 rounded-2xl shadow-sm border transition-colors ${
                  reason.isActive 
                    ? 'bg-amber-50 border-amber-100 text-amber-600' 
                    : 'bg-slate-50 border-slate-100 text-slate-400'
                }`}>
                  <Clock size={28} />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                  <button
                    onClick={() => {
                      setEditingReason({
                        ...reason,
                        queues: reason.queues?.map((q: any) => typeof q === 'object' ? q._id : q) || []
                      });
                      setIsModalOpen(true);
                    }}
                    className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-slate-50 rounded-xl transition-all"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Excluir este motivo de pausa?')) deleteMutation.mutate(reason._id);
                    }}
                    className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-slate-50 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              
              <div className="px-8 space-y-1">
                <h3 className="text-xl font-black text-slate-800 tracking-tight group-hover:text-amber-600 transition-colors">
                  {reason.name}
                </h3>
                <div className="flex items-center gap-2 text-amber-600 font-black text-xs uppercase tracking-widest py-1">
                  <Clock size={12} />
                  {reason.duration} minutos
                </div>
                <p className="text-sm font-medium text-slate-400 line-clamp-2 min-h-[40px]">
                  {reason.description || 'Nenhuma descrição informada.'}
                </p>
              </div>

              <div className="p-8 mt-4 border-t border-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ListFilter size={14} className="text-slate-300" />
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                    {reason.queues?.length || 0} Filas Vinculadas
                  </span>
                </div>
                
                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  reason.isActive ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-400'
                }`}>
                  {reason.isActive ? 'Ativo' : 'Inativo'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[999] p-8 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden border border-white/40 animate-in zoom-in-95 duration-500 flex flex-col max-h-[90vh]">
            <div className="p-10 border-b border-slate-100/50 flex justify-between items-start">
              <div className="space-y-1">
                 <div className="flex items-center gap-2 text-amber-600 mb-1">
                    <ShieldCheck size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Configuração de Pausa</span>
                 </div>
                 <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                    {editingReason?._id ? 'Editar Motivo' : 'Novo Motivo de Pausa'}
                 </h2>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome do Motivo</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all shadow-inner"
                    placeholder="Ex: Treinamento ou Almoço"
                    value={editingReason?.name || ''}
                    onChange={(e) => setEditingReason({ ...editingReason, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Duração (Minutos)</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all shadow-inner"
                    placeholder="Ex: 30"
                    value={editingReason?.duration || ''}
                    onChange={(e) => setEditingReason({ ...editingReason, duration: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descrição</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[100px] focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all shadow-inner"
                  placeholder="Explique o propósito desta pausa..."
                  value={editingReason?.description || ''}
                  onChange={(e) => setEditingReason({ ...editingReason, description: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <ListFilter size={16} className="text-amber-500" />
                  Filas Permitidas (Vazio = Todas)
                </label>
                
                <div className="relative">
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-12 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all"
                    placeholder="Buscar fila por nome..."
                    value={queueSearch}
                    onChange={(e) => setQueueSearch(e.target.value)}
                  />
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-2 bg-slate-50/50 rounded-3xl border border-slate-100 min-h-[320px]">
                    {queues.length > 0 ? (
                      queues.map((q: any) => {
                        const isSelected = editingReason?.queues?.includes(q._id);
                        return (
                          <button
                            key={q._id}
                            onClick={() => toggleQueue(q._id)}
                            className={`flex items-center gap-4 p-4 rounded-[20px] transition-all group border-2 ${
                              isSelected 
                                ? 'bg-white border-amber-500 shadow-md' 
                                : 'bg-white/40 border-transparent hover:border-slate-100'
                            }`}
                          >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs transition-colors ${
                              isSelected ? 'bg-amber-500 text-white' : 'bg-slate-50 text-slate-400'
                            }`}>
                              {q.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-black truncate ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>{q.name}</p>
                            </div>
                            {isSelected && <Check size={18} className="text-amber-500" />}
                          </button>
                        );
                      })
                    ) : (
                      <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-400">
                        <ListFilter size={48} className="opacity-20 mb-4" />
                        <p className="text-xs font-bold uppercase tracking-widest">Nenhuma fila encontrada</p>
                      </div>
                    )}
                  </div>

                  {queueMeta && queueMeta.pageCount > 1 && (
                    <div className="flex justify-center items-center gap-3 py-2">
                      <button
                        onClick={() => setQueuePage(p => Math.max(1, p - 1))}
                        disabled={queuePage === 1}
                        className="p-2 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-amber-500 disabled:opacity-50 transition-all"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                        {queuePage} / {queueMeta.pageCount}
                      </span>
                      <button
                        onClick={() => setQueuePage(p => Math.min(queueMeta.pageCount, p + 1))}
                        disabled={queuePage === queueMeta.pageCount}
                        className="p-2 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-amber-500 disabled:opacity-50 transition-all"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-10 bg-slate-50/50 backdrop-blur-sm border-t border-slate-100 flex justify-end gap-6">
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={!editingReason?.name || !editingReason?.duration || createMutation.isPending || updateMutation.isPending}
                className="bg-amber-500 text-white px-10 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-amber-100/50 flex items-center gap-3 transition-all hover:scale-105"
              >
                {(createMutation.isPending || updateMutation.isPending) ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                Salvar Configurações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
