import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CalendarPlus,
  Network,
  Pencil,
  MessageSquare,
  Plus,
  Trash2,
  XIcon,
  Camera,
  Bot,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router';
import { getAllBotsByOrganizationId } from '../../services/bots/get';
import { createBotService, updateBotService, deleteBotService, uploadBotAvatarService } from '../../services/bots/bots.service';
import { formatDate } from '../../helpers';

export default function BotsScreen() {
  const { t } = useTranslation();
  const { orgId } = useParams();
  const [testingBot, setTestingBot] = useState<any | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBotId, setEditingBotId] = useState<string | null>(null);
  const [botName, setBotName] = useState('');
  const [botDescription, setBotDescription] = useState('');

  const [page, setPage] = useState(1);
  const limit = 9;

  const { data: botsRes } = useQuery({
    queryFn: () => getAllBotsByOrganizationId(orgId ?? '', page, limit),
    queryKey: ['getAllBotsByOrganizationId', orgId, page, limit],
  });

  const bots = botsRes?.data || [];
  const meta = botsRes?.meta;

  const createMutation = useMutation({
    mutationFn: (payload: any) => createBotService(orgId ?? '', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getAllBotsByOrganizationId'] });
      setIsModalOpen(false);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => updateBotService(orgId ?? '', id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getAllBotsByOrganizationId'] });
      setIsModalOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBotService(orgId ?? '', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getAllBotsByOrganizationId'] });
    }
  });

  const handleOpenModal = (bot?: any) => {
    if (bot) {
      setEditingBotId(bot._id);
      setBotName(bot.name);
      setBotDescription(bot.description || '');
    } else {
      setEditingBotId(null);
      setBotName('');
      setBotDescription('');
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!botName) return;

    const payload = {
      name: botName,
      description: botDescription,
    };

    if (editingBotId) {
      updateMutation.mutate({ id: editingBotId, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-2">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">{t('bots.Title', 'Gestão de Bots')}</h1>
            <p className="text-slate-500 font-medium text-sm">Crie e configure seus assistentes virtuais de forma intuitiva</p>
          </div>
          <button 
            onClick={() => handleOpenModal()} 
            className="premium-gradient text-white px-6 py-3 rounded-2xl shadow-lg shadow-indigo-100 font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <Plus size={20} />
            {t('bots.NewBot', 'Novo Bot')}
          </button>
        </div>

        {/* Grid Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {bots?.map((bot) => (
            <div
              key={bot._id}
              className="glass-card flex flex-col group transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl border-transparent hover:border-white/80"
            >
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse shadow-sm shadow-indigo-300" />
              </div>

              {/* Card Header & Content */}
              <div className="p-8 pb-4 flex flex-col items-center text-center">
                {/* Modern Avatar System */}
                <div
                  className="w-24 h-24 mb-6 flex items-center justify-center bg-white rounded-[2rem] shadow-xl border-4 border-white/50 relative group/avatar cursor-pointer overflow-hidden transition-transform duration-500 hover:rotate-6 active:scale-90"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = async (e: any) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        await uploadBotAvatarService(orgId ?? '', bot._id, file);
                        queryClient.invalidateQueries({ queryKey: ['getAllBotsByOrganizationId'] });
                      } catch (err) {
                        alert('Erro ao enviar imagem. Verifique se tem menos de 5MB.');
                      }
                    };
                    input.click();
                  }}
                  title="Alterar Avatar"
                >
                  <img
                    src={bot.avatarUrl ? `${import.meta.env.PUBLIC_API_URL.replace('/admin', '') || 'http://localhost:5001'}${bot.avatarUrl.replace('/api/', '/')}` : '/icon_logo.png'}
                    alt="Avatar do Bot"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-all duration-300 backdrop-blur-sm">
                    <Camera className="text-white w-6 h-6" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">
                  {bot.name}
                </h3>
                <p className="text-sm text-slate-400 font-medium line-clamp-2 min-h-[2.5rem] px-4">
                  {bot.description || 'Nenhuma descrição definida para este bot.'}
                </p>
              </div>

              {/* Bot Meta Info */}
              <div className="px-8 py-4 space-y-3">
                 <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    <div className="flex items-center gap-2">
                       <CalendarPlus size={14} className="text-slate-300" />
                       <span>Criado em {formatDate(new Date(bot.createdAt))}</span>
                    </div>
                 </div>
                 <div className="h-px bg-slate-100/50 w-full" />
              </div>

              {/* Premium Card Footer Actions */}
              <div className="p-8 pt-2 grid grid-cols-2 gap-3 mt-auto">
                <button
                  onClick={() => navigate(`/flows/${bot.activeFlowId}`)}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-3 rounded-2xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
                  title="Construir Fluxo"
                >
                  <Network size={16} />
                  Fluxo
                </button>
                <button
                  onClick={() => setTestingBot(bot)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 p-3 rounded-2xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
                  title="Modo Teste"
                >
                  <MessageSquare size={16} />
                  Testar
                </button>
                <button 
                  onClick={() => handleOpenModal(bot)} 
                  className="bg-slate-50 hover:bg-slate-100 text-slate-500 p-3 rounded-2xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Pencil size={16} />
                  Editar
                </button>
                <button 
                  onClick={() => { if (window.confirm('Tem certeza?')) deleteMutation.mutate(bot._id); }} 
                  className="bg-rose-50 hover:bg-rose-100 text-rose-500 p-3 rounded-2xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Trash2 size={16} />
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Controls */}
        {meta && meta.pageCount > 1 && (
          <div className="mt-12 flex justify-center items-center gap-4 animate-in fade-in duration-700">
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
      </div>

      {/* Premium Modal Overhaul */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
          <div className="glass-card !bg-white/90 w-full max-w-md overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 shadow-2xl relative z-10 border-white">
            <div className="px-8 py-6 border-b border-slate-100/60 flex justify-between items-center bg-white/50">
              <div className="space-y-0.5">
                <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                  {editingBotId ? 'Editar Bot' : 'Novo Bot'}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Configurações Gerais</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-all active:scale-90"
              >
                <XIcon size={20} />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Identificação</label>
                <input
                  type="text"
                  value={botName}
                  onChange={(e) => setBotName(e.target.value)}
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none"
                  placeholder="Ex: Assistente de Suporte"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Sobre o Bot</label>
                <textarea
                  value={botDescription}
                  onChange={(e) => setBotDescription(e.target.value)}
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none resize-none"
                  placeholder="Breve descrição das funções deste bot..."
                  rows={4}
                />
              </div>
            </div>
            <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100/60 flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2.5 rounded-xl text-slate-500 font-bold text-sm hover:bg-slate-100 transition-all active:scale-95"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="premium-gradient text-white px-8 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-100 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Floating Chat Simulation */}
      {testingBot && (
        <div
          className="fixed bottom-10 right-10 z-[200] flex flex-col glass-card !rounded-[2.5rem] overflow-hidden bg-white/95 border-none animate-in slide-in-from-right-10 duration-500 shadow-2xl"
          style={{ width: 420, height: 650, boxShadow: '0 30px 60px -12px rgba(0,0,0,0.15)' }}
        >
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white p-6 flex justify-between items-center shadow-lg">
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner">
                  <Bot size={22} className="text-white" />
               </div>
               <div className="flex flex-col">
                  <span className="text-sm font-black tracking-tight leading-none mb-1">{testingBot.name}</span>
                  <div className="flex items-center gap-1.5">
                     <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-sm shadow-emerald-400" />
                     <span className="text-[10px] text-indigo-100 font-bold uppercase tracking-widest">Simulador Web</span>
                  </div>
               </div>
            </div>
            <button
              onClick={() => setTestingBot(null)}
              className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all active:scale-90"
            >
              <XIcon size={20} />
            </button>
          </div>
          <iframe
            src={`${import.meta.env.PUBLIC_CHAT_API}/test.html?botId=${testingBot._id}&flowId=${testingBot.activeFlowId}&botName=${encodeURIComponent(testingBot.name)}`}
            className="flex-1 w-full bg-slate-50 border-none"
            title="Chat Widget Test"
          />
        </div>
      )}
    </div>
  );
}
