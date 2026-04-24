import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Zap, 
  Layers, 
  X, 
  Check, 
  Save, 
  MessageSquare,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Search
} from 'lucide-react';
import { 
  getQuickMessagesService, 
  createQuickMessageService, 
  updateQuickMessageService, 
  deleteQuickMessageService, 
  type TQuickMessage 
} from '../../services/quick-messages.service';
import { getQueuesService } from '../../services/flows/queues.service';

export default function QuickMessagesScreen() {
  const { orgId } = useParams();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 9;
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Partial<TQuickMessage> | null>(null);

  const { data: messagesRes, isLoading } = useQuery({
    queryKey: ['quick-messages', orgId, page, limit, search],
    queryFn: () => getQuickMessagesService(orgId as string, page, limit, search),
    enabled: !!orgId,
  });

  const messages = messagesRes?.data || [];
  const meta = messagesRes?.meta;

  const { data: queuesRes } = useQuery({
    queryKey: ['queues', orgId, 'lookup'],
    queryFn: () => getQueuesService(orgId as string, 1, 100),
    enabled: !!orgId,
  });

  const queues = queuesRes?.data || [];

  const createMutation = useMutation({
    mutationFn: createQuickMessageService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quick-messages', orgId] });
      setIsModalOpen(false);
      setEditingMessage(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<TQuickMessage>) => updateQuickMessageService(editingMessage?._id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quick-messages', orgId] });
      setIsModalOpen(false);
      setEditingMessage(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteQuickMessageService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quick-messages', orgId] });
    },
  });

  const handleSave = () => {
    if (!editingMessage?.name || !editingMessage?.message) return;
    const payload = {
      ...editingMessage,
      organizationId: orgId,
    };

    if (editingMessage._id) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-12 relative overflow-hidden">
      {/* Ambient backgrounds */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-50/20 blur-[120px] rounded-full -z-10" />

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-amber-600 text-white rounded-2xl shadow-lg shadow-amber-100">
                <Zap size={24} />
             </div>
             <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                Mensagens Rápidas
             </h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Configure respostas pré-definidas para agilizar o atendimento.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar mensagem..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white border border-slate-100 rounded-2xl pl-12 pr-6 py-4 text-xs font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all shadow-sm w-64"
            />
          </div>
          <button
            onClick={() => {
              setEditingMessage({ name: '', message: '', queueId: null, isActive: true });
              setIsModalOpen(true);
            }}
            className="premium-gradient-amber bg-amber-600 text-white px-8 py-4 rounded-2xl shadow-lg shadow-amber-100 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 text-xs font-black uppercase tracking-widest"
          >
            <Plus size={20} />
            Nova Mensagem
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
             <div key={i} className="glass-card h-64 animate-pulse bg-slate-100/30" />
          ))
        ) : (
          messages?.map((msg, index) => (
            <div 
              key={msg._id} 
              className="glass-card group hover:shadow-2xl hover:shadow-amber-100/40 transition-all duration-500 animate-in fade-in zoom-in-95"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className={`p-4 rounded-2xl shadow-sm border transition-colors ${
                  msg.isActive 
                    ? 'bg-amber-50 border-amber-100 text-amber-600' 
                    : 'bg-slate-50 border-slate-100 text-slate-400'
                }`}>
                  <MessageSquare size={28} />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                  <button
                    onClick={() => {
                      setEditingMessage(msg);
                      setIsModalOpen(true);
                    }}
                    className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-white rounded-xl transition-all shadow-sm"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Excluir esta mensagem?')) deleteMutation.mutate(msg._id);
                    }}
                    className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-white rounded-xl transition-all shadow-sm"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              
              <div className="px-8 space-y-1">
                <h3 className="text-xl font-black text-slate-800 tracking-tight group-hover:text-amber-600 transition-colors">
                  {msg.name}
                </h3>
                <p className="text-sm font-medium text-slate-400 line-clamp-3 min-h-[60px]">
                  {msg.message}
                </p>
              </div>

              <div className="p-8 mt-4 border-t border-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-slate-50 rounded-lg text-slate-400">
                    <Layers size={14} />
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {msg.queueId?.name || 'Global'}
                  </span>
                </div>
                
                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  msg.isActive ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-400'
                }`}>
                  {msg.isActive ? 'Ativa' : 'Inativa'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination Controls */}
      {meta && meta.pageCount > 1 && (
        <div className="flex justify-center items-center gap-4 mt-12 animate-in fade-in duration-700">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-amber-600 hover:border-amber-200 transition-all shadow-sm disabled:opacity-50 active:scale-90"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="px-6 py-2.5 bg-white border border-slate-100 rounded-2xl shadow-sm">
             <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">
               Página {page} de {meta.pageCount}
             </span>
          </div>
          <button
            onClick={() => setPage(p => Math.min(meta.pageCount, p + 1))}
            disabled={page === meta.pageCount}
            className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-amber-600 hover:border-amber-200 transition-all shadow-sm disabled:opacity-50 active:scale-90"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      {/* Modal - Premium Glass */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[999] p-8 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden border border-white/40 animate-in zoom-in-95 duration-500 flex flex-col max-h-[90vh]">
            <div className="p-10 border-b border-slate-100/50 flex justify-between items-start">
              <div className="space-y-1">
                 <div className="flex items-center gap-2 text-amber-600 mb-1">
                    <ShieldCheck size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Configuração</span>
                 </div>
                 <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                    {editingMessage?._id ? 'Editar Mensagem' : 'Nova Resposta Rápida'}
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
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Atalho / Nome</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all shadow-inner"
                    placeholder="/boas-vindas"
                    value={editingMessage?.name || ''}
                    onChange={(e) => setEditingMessage({ ...editingMessage, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                   <button 
                     onClick={() => setEditingMessage({ ...editingMessage, isActive: !editingMessage?.isActive })}
                     className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                       editingMessage?.isActive 
                         ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                         : 'bg-slate-50 text-slate-400 border-slate-100'
                     }`}
                   >
                     {editingMessage?.isActive ? 'Mensagem Ativa' : 'Mensagem Inativa'}
                   </button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Layers size={16} className="text-amber-500" />
                  Vincular a um Departamento (Opcional)
                </label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all shadow-inner"
                  value={editingMessage?.queueId || ''}
                  onChange={(e) => setEditingMessage({ ...editingMessage, queueId: e.target.value || null })}
                >
                  <option value="">Disponível para todos (Global)</option>
                  {queues.map((q) => (
                    <option key={q._id} value={q._id}>{q.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Conteúdo da Mensagem</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[150px] focus:outline-none focus:ring-4 focus:ring-amber-50 transition-all shadow-inner"
                  placeholder="Olá! Sou o {{operador}}, como posso te ajudar hoje?"
                  value={editingMessage?.message || ''}
                  onChange={(e) => setEditingMessage({ ...editingMessage, message: e.target.value })}
                />
                <p className="text-[10px] font-bold text-slate-400 mt-2 ml-1">
                  Dica: Você pode usar variáveis como {"{{nome}}"} se o sistema suportar preenchimento dinâmico.
                </p>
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
                disabled={!editingMessage?.name || !editingMessage?.message || createMutation.isPending || updateMutation.isPending}
                className="premium-gradient-amber bg-amber-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-amber-100/50 flex items-center gap-3 transition-all hover:scale-105"
              >
                {(createMutation.isPending || updateMutation.isPending) ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                Confirmar Configurações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
