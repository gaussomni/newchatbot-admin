import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Pencil,
  Trash2,
  Headphones,
  Users,
  X,
  Check,
  Save,
  Layout,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Search
} from 'lucide-react';
import { getQueuesService, createQueueService, updateQueueService, deleteQueueService, type TQueue } from '../../services/flows/queues.service';
import { getFlowsService } from '../../services/flows/flows.service';
import { getUsersService } from '../../services/users';
import { UserRole } from '../../types/user/user';
import { BusinessHoursPicker } from '../../components/channels/BusinessHoursPicker';
import { Clock, BarChart, Settings2 } from 'lucide-react';

export default function QueuesScreen() {
  const { orgId } = useParams();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 9;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQueue, setEditingQueue] = useState<Partial<TQueue> | null>(null);
  const [deletingQueueId, setDeletingQueueId] = useState<string | null>(null);
  const [operatorSearch, setOperatorSearch] = useState('');
  const [operatorPage, setOperatorPage] = useState(1);
  const operatorLimit = 6;

  const { data: queuesRes, isLoading } = useQuery({
    queryKey: ['queues', orgId, page, limit],
    queryFn: () => getQueuesService(orgId as string, page, limit),
    enabled: !!orgId,
  });

  const queues = queuesRes?.data || [];
  const meta = queuesRes?.meta;

  const { data: usersRes } = useQuery({
    queryKey: ['users', orgId, 'lookup', operatorSearch, operatorPage],
    queryFn: () => getUsersService({
      organizationId: orgId,
      search: operatorSearch,
      page: operatorPage,
      limit: operatorLimit
    }),
    enabled: !!orgId && isModalOpen,
  });

  useEffect(() => {
    setOperatorPage(1);
  }, [operatorSearch]);

  const operatorMeta = usersRes?.meta;

  const operators = usersRes?.data?.filter(u => u.role === UserRole.OPERATOR || u.role === UserRole.SUPERVISOR) || [];

  const { data: flows } = useQuery({
    queryKey: ['flows', orgId, 'lookup'],
    queryFn: () => getFlowsService(orgId as string),
    enabled: !!orgId,
  });

  const createMutation = useMutation({
    mutationFn: createQueueService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queues', orgId] });
      setIsModalOpen(false);
      setEditingQueue(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<TQueue>) => updateQueueService(editingQueue?._id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queues', orgId] });
      setIsModalOpen(false);
      setEditingQueue(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteQueueService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queues', orgId] });
    },
  });

  const handleSave = () => {
    if (!editingQueue?.name) return;
    const payload = {
      ...editingQueue,
      organizationId: orgId,
    };

    if (editingQueue._id) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const toggleOperator = (operatorId: string) => {
    const currentOperators = editingQueue?.operators || [];
    const exists = currentOperators.some((op: any) => (typeof op === 'string' ? op === operatorId : op._id === operatorId));

    if (exists) {
      setEditingQueue({
        ...editingQueue,
        operators: currentOperators.filter((op: any) => (typeof op === 'string' ? op !== operatorId : op._id !== operatorId))
      });
    } else {
      setEditingQueue({
        ...editingQueue,
        operators: [...currentOperators, operatorId]
      });
    }
  };

  return (
    <div className="p-8 pb-20 max-w-[1600px] mx-auto space-y-12 relative overflow-hidden">
      {/* Ambient backgrounds */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-50/20 blur-[120px] rounded-full -z-10" />

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
              <Layout size={24} />
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
              Departamentos
            </h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Configure suas filas de transbordo e atendimento humano.</p>
        </div>

        <button
          onClick={() => {
            setEditingQueue({
              name: '',
              description: '',
              operators: [],
              isActive: true,
              priority: 0,
              maxConcurrentSessions: 5,
              businessHours: {
                enabled: false,
                schedule: [],
                outOfOfficeMessage: 'Estamos fora do horário de atendimento. Retornaremos em breve.'
              },
              welcomeMessage: 'Olá, sou o(a) {{operador}} e vou te ajudar hoje.',
              offlineMessage: 'Não há operadores disponíveis no momento. Por favor, tente novamente mais tarde.',
              postTabulationAction: {
                type: 'NONE',
                message: 'Atendimento encerrado. Obrigado pelo contato!',
                flowId: ''
              },
              serviceTimeout: 0,
              showQueuePosition: true,
              queuePositionMessage: 'Sua posição atual na fila é {{posicao}}. Aguarde um instante que logo um operador irá lhe atender.',
              queueArrivalMessage: 'Chegou sua vez! Aguarde um instante que logo um operador irá lhe atender.'
            });
            setIsModalOpen(true);
          }}
          className="premium-gradient text-white px-8 py-4 rounded-2xl shadow-lg shadow-indigo-100 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 text-xs font-black uppercase tracking-widest"
        >
          <Plus size={20} />
          Criar Nova Fila
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card h-64 animate-pulse bg-slate-100/30" />
          ))
        ) : (
          queues?.map((queue, index) => (
            <div
              key={queue._id}
              className="glass-card group hover:shadow-2xl hover:shadow-indigo-100/40 transition-all duration-500 animate-in fade-in zoom-in-95"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className={`p-4 rounded-2xl shadow-sm border transition-colors ${queue.isActive
                    ? 'bg-indigo-50 border-indigo-100 text-indigo-600'
                    : 'bg-slate-50 border-slate-100 text-slate-400'
                  }`}>
                  <Headphones size={28} />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                  <button
                    onClick={() => {
                      setEditingQueue(queue);
                      setIsModalOpen(true);
                    }}
                    className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all shadow-sm"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => {
                      setDeletingQueueId(queue._id);
                    }}
                    className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-white rounded-xl transition-all shadow-sm"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="px-8 space-y-1">
                <h3 className="text-xl font-black text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">
                  {queue.name}
                </h3>
                <p className="text-sm font-medium text-slate-400 line-clamp-2 min-h-[40px]">
                  {queue.description || 'Nenhuma descrição informada para este departamento.'}
                </p>
              </div>

              <div className="p-8 mt-4 border-t border-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-3">
                    {queue.operators.slice(0, 3).map((op: any, i) => (
                      <div
                        key={i}
                        className="w-9 h-9 rounded-xl bg-white border-2 border-slate-50 flex items-center justify-center text-[10px] font-black text-indigo-600 shadow-sm transition-transform hover:scale-110 hover:z-10"
                        title={op.name}
                      >
                        {op.name?.charAt(0) || 'U'}
                      </div>
                    ))}
                    {queue.operators.length > 3 && (
                      <div className="w-9 h-9 rounded-xl bg-slate-50 border-2 border-white flex items-center justify-center text-[10px] font-black text-slate-400">
                        +{queue.operators.length - 3}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                    {queue.operators.length} Agentes
                  </span>
                </div>

                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${queue.isActive ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                  {queue.isActive ? 'Online' : 'Offline'}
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
            className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm disabled:opacity-50 active:scale-90"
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
            className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm disabled:opacity-50 active:scale-90"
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
                <div className="flex items-center gap-2 text-indigo-600 mb-1">
                  <ShieldCheck size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Configuração</span>
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                  {editingQueue?._id ? 'Editar Fila' : 'Novo Departamento'}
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
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome Identificador</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                    placeholder="Ex: Comercial ou Vendas"
                    value={editingQueue?.name || ''}
                    onChange={(e) => setEditingQueue({ ...editingQueue, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status Operacional</label>
                  <button
                    onClick={() => setEditingQueue({ ...editingQueue, isActive: !editingQueue?.isActive })}
                    className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${editingQueue?.isActive
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        : 'bg-slate-50 text-slate-400 border-slate-100'
                      }`}
                  >
                    {editingQueue?.isActive ? 'Fila Ativa' : 'Fila Inativa'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <BarChart size={14} className="text-indigo-400" />
                    Limite de Sessões (P/ Agente)
                  </label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                    placeholder="Ex: 5"
                    value={editingQueue?.maxConcurrentSessions || 0}
                    onChange={(e) => setEditingQueue({ ...editingQueue, maxConcurrentSessions: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <ShieldCheck size={14} className="text-indigo-400" />
                    Prioridade da Fila (0-100)
                  </label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                    placeholder="Ex: 10"
                    value={editingQueue?.priority || 0}
                    onChange={(e) => setEditingQueue({ ...editingQueue, priority: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Clock size={14} className="text-indigo-400" />
                  Tempo Limite de Operação (Minutos)
                </label>
                <input
                  type="number"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                  placeholder="Ex: 480 (8 horas)"
                  value={editingQueue?.serviceTimeout || 0}
                  onChange={(e) => setEditingQueue({ ...editingQueue, serviceTimeout: parseInt(e.target.value) })}
                />
                <p className="text-[9px] font-bold text-slate-400 ml-1 uppercase tracking-tighter">
                  Define quanto tempo o operador pode permanecer online nesta fila antes de ser desconectado automaticamente. <span className="text-indigo-600 font-black">0 = Desativado</span>.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Settings2 size={14} className="text-indigo-400" />
                  Mensagem de Boas-vindas (Ao atribuir operador)
                </label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[80px] focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                  placeholder="Ex: Olá, eu sou o(a) {{operador}}, como posso ajudar?"
                  value={editingQueue?.welcomeMessage || ''}
                  onChange={(e) => setEditingQueue({ ...editingQueue, welcomeMessage: e.target.value })}
                />
                <p className="text-[9px] font-bold text-slate-400 ml-1 uppercase tracking-tighter">
                  Dica: Use <span className="text-indigo-600">{"{{operador}}"}</span> para inserir o nome do atendente automaticamente.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Clock size={14} className="text-rose-400" />
                  Mensagem de Indisponibilidade (Sem operadores online)
                </label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[80px] focus:outline-none focus:ring-4 focus:ring-rose-50 transition-all shadow-inner"
                  placeholder="Ex: Não há operadores disponíveis no momento..."
                  value={editingQueue?.offlineMessage || ''}
                  onChange={(e) => setEditingQueue({ ...editingQueue, offlineMessage: e.target.value })}
                />
                <p className="text-[9px] font-bold text-slate-400 ml-1 uppercase tracking-tighter">
                  Esta mensagem será enviada se <span className="text-rose-600">nenhum</span> atendente da fila estiver online.
                </p>
              </div>

              <div className="p-8 bg-indigo-50/30 rounded-[32px] border border-indigo-100/50 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
                      <BarChart size={14} />
                      Notificar Posição na Fila
                    </label>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Informa ao cliente em qual lugar ele está na espera.</p>
                  </div>
                  <button
                    onClick={() => setEditingQueue({ ...editingQueue, showQueuePosition: !editingQueue?.showQueuePosition })}
                    className={`w-12 h-6 rounded-full relative transition-all ${editingQueue?.showQueuePosition ? 'bg-indigo-600' : 'bg-slate-300'}`}
                  >
                    <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all ${editingQueue?.showQueuePosition ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>

                {editingQueue?.showQueuePosition && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Mensagem de Posição</label>
                      <textarea
                        className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[80px] focus:outline-none focus:ring-4 focus:ring-indigo-100/50 transition-all shadow-sm"
                        placeholder="Ex: Sua posição na fila é {{posicao}}."
                        value={editingQueue?.queuePositionMessage || ''}
                        onChange={(e) => setEditingQueue({ ...editingQueue, queuePositionMessage: e.target.value })}
                      />
                      <p className="text-[9px] font-bold text-slate-400 ml-1 uppercase tracking-tighter">
                        Use <span className="text-indigo-600">{"{{posicao}}"}</span> para o número da posição.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Mensagem de "Sua Vez"</label>
                      <textarea
                        className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[80px] focus:outline-none focus:ring-4 focus:ring-indigo-100/50 transition-all shadow-sm"
                        placeholder="Ex: Chegou sua vez! Logo você será atendido."
                        value={editingQueue?.queueArrivalMessage || ''}
                        onChange={(e) => setEditingQueue({ ...editingQueue, queueArrivalMessage: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Clock size={16} className="text-indigo-500" />
                  Horário de Atendimento do Departamento
                </label>
                <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100">
                  <BusinessHoursPicker
                    value={editingQueue?.businessHours || { enabled: false, schedule: [], outOfOfficeMessage: '' }}
                    onChange={(val) => setEditingQueue({ ...editingQueue, businessHours: val })}
                  />
                </div>
              </div>

              <div className="space-y-6">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Check size={16} className="text-indigo-500" />
                  Ação Pós-Atendimento (Tabulação)
                </label>

                <div className="grid grid-cols-3 gap-3">
                  {(['NONE', 'MESSAGE', 'FLOW'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setEditingQueue({
                        ...editingQueue,
                        postTabulationAction: { ...editingQueue?.postTabulationAction, type } as any
                      })}
                      className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${editingQueue?.postTabulationAction?.type === type
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg'
                          : 'bg-white text-slate-400 border-slate-100'
                        }`}
                    >
                      {type === 'NONE' ? 'Nenhuma' : type === 'MESSAGE' ? 'Mensagem' : 'Fluxo/Bot'}
                    </button>
                  ))}
                </div>

                {editingQueue?.postTabulationAction?.type === 'MESSAGE' && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Mensagem Final</label>
                    <textarea
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[80px] focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all font-mono"
                      placeholder="Ex: Atendimento encerrado. Obrigado!"
                      value={editingQueue?.postTabulationAction?.message || ''}
                      onChange={(e) => setEditingQueue({
                        ...editingQueue,
                        postTabulationAction: { ...editingQueue?.postTabulationAction, message: e.target.value } as any
                      })}
                    />
                  </div>
                )}

                {editingQueue?.postTabulationAction?.type === 'FLOW' && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Selecionar Bot (Pesquisa)</label>
                    <div className="relative">
                      <select
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner appearance-none"
                        value={editingQueue?.postTabulationAction?.flowId || ''}
                        onChange={(e) => setEditingQueue({
                          ...editingQueue,
                          postTabulationAction: { ...editingQueue?.postTabulationAction, flowId: e.target.value } as any
                        })}
                      >
                        <option value="">Selecione um Bot...</option>
                        {flows?.map(f => (
                          <option key={f._id} value={f._id}>{f.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <ChevronRight size={16} className="rotate-90" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descrição do Atendimento</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 min-h-[100px] focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                  placeholder="Explique o propósito desta fila para os gestores..."
                  value={editingQueue?.description || ''}
                  onChange={(e) => setEditingQueue({ ...editingQueue, description: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Users size={16} className="text-indigo-500" />
                  Selecione os Agentes Vinculados
                </label>

                <div className="relative">
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-12 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                    placeholder="Buscar agente por nome ou e-mail..."
                    value={operatorSearch}
                    onChange={(e) => setOperatorSearch(e.target.value)}
                  />
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-2 bg-slate-50/50 rounded-3xl border border-slate-100 min-h-[320px]">
                    {operators.length > 0 ? (
                      operators.map((op) => {
                        const isSelected = editingQueue?.operators?.some((o: any) => (typeof o === 'string' ? o === op._id : o._id === op._id));
                        return (
                          <button
                            key={op._id}
                            onClick={() => toggleOperator(op._id)}
                            className={`flex items-center gap-4 p-4 rounded-[20px] transition-all group border-2 ${isSelected
                                ? 'bg-white border-indigo-600 shadow-md'
                                : 'bg-white/40 border-transparent hover:border-slate-100'
                              }`}
                          >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs transition-colors ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400'
                              }`}>
                              {op.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-black truncate ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>{op.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 truncate uppercase tracking-tighter">
                                {op.email.split('@')[0]}
                              </p>
                            </div>
                            {isSelected && <Check size={18} className="text-indigo-600" />}
                          </button>
                        );
                      })
                    ) : (
                      <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-400">
                        <Users size={48} className="opacity-20 mb-4" />
                        <p className="text-xs font-bold uppercase tracking-widest">Nenhum agente encontrado</p>
                      </div>
                    )}
                  </div>

                  {operatorMeta && operatorMeta.pageCount > 1 && (
                    <div className="flex justify-center items-center gap-3 py-2">
                      <button
                        onClick={() => setOperatorPage(p => Math.max(1, p - 1))}
                        disabled={operatorPage === 1}
                        className="p-2 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-indigo-600 disabled:opacity-50 transition-all"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                        {operatorPage} / {operatorMeta.pageCount}
                      </span>
                      <button
                        onClick={() => setOperatorPage(p => Math.min(operatorMeta.pageCount, p + 1))}
                        disabled={operatorPage === operatorMeta.pageCount}
                        className="p-2 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-indigo-600 disabled:opacity-50 transition-all"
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
                disabled={!editingQueue?.name || createMutation.isPending || updateMutation.isPending}
                className="premium-gradient text-white px-10 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-indigo-100/50 flex items-center gap-3 transition-all hover:scale-105"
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
      {/* Delete Confirmation Modal */}
      {deletingQueueId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-8 animate-in fade-in duration-300">
          <div className="bg-white rounded-[32px] w-full max-w-md shadow-2xl p-10 space-y-8 animate-in zoom-in-95 duration-500 border border-slate-100/50">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-rose-50 text-rose-500 rounded-2xl">
                <Trash2 size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Excluir Departamento?</h3>
                <p className="text-sm font-medium text-slate-400">Esta ação não pode ser desfeita. Todos os atendimentos pendentes nesta fila precisarão ser redirecionados.</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  deleteMutation.mutate(deletingQueueId);
                  setDeletingQueueId(null);
                }}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-rose-200/50 transition-all hover:scale-[1.02] active:scale-95"
              >
                Confirmar Exclusão
              </button>
              <button
                onClick={() => setDeletingQueueId(null)}
                className="w-full bg-slate-50 text-slate-400 py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all hover:bg-slate-100"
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
