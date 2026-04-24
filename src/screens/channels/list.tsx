import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router';
import {
  MessageCircle,
  Plus,
  Trash2,
  ExternalLink,
  Bot as BotIcon,
  Cpu,
  ShieldCheck,
  Layout,
  Globe,
  Zap,
  ArrowRight,
  ChevronRight,
  Layers,
  Sparkles,
  ChevronLeft,
  Copy,
  X,
  Check,
  Link as LinkIcon
} from 'lucide-react';
import { BusinessHoursPicker } from '../../components/channels/BusinessHoursPicker';
import { FacebookIcon } from '../../components/icons/FacebookIcon';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { InstagramIcon } from '../../components/icons/InstagramIcon';
import { getChannelsService, createChannelService, updateChannelService, deleteChannelService, type Channel } from '../../services/channels/channels.service';
import { getAllBotsByOrganizationId } from '../../services/bots/get';

// Mapa de ícones e cores por tipo/provedor
const channelTypeConfig: Record<string, any> = {
  whatsapp: {
    name: 'WhatsApp Business',
    icon: WhatsAppIcon,
    color: '#25D366',
    gradient: 'from-emerald-400 to-emerald-600',
    shadow: 'shadow-emerald-200',
  },
  telegram: {
    name: 'Telegram Bot',
    icon: Zap,
    color: '#0088cc',
    gradient: 'from-sky-400 to-sky-600',
    shadow: 'shadow-sky-200',
  },
  instagram: {
    name: 'Instagram Direct',
    icon: InstagramIcon,
    color: '#E1306C',
    gradient: 'from-fuchsia-500 to-rose-600',
    shadow: 'shadow-rose-100',
  },
  facebook: {
    name: 'Facebook Messenger',
    icon: FacebookIcon,
    color: '#1877F2',
    gradient: 'from-blue-500 to-blue-700',
    shadow: 'shadow-blue-200',
  },
  webchat: {
    name: 'Webchat Widget',
    icon: Globe,
    color: '#ffc107',
    gradient: 'from-amber-400 to-orange-500',
    shadow: 'shadow-amber-100',
  },
  sms: {
    name: 'SMS Corporativo',
    icon: Layers,
    color: '#9c27b0',
    gradient: 'from-purple-500 to-indigo-600',
    shadow: 'shadow-purple-100',
  },
};

const providerCatalog = [
  {
    type: 'whatsapp',
    title: 'WhatsApp Business',
    icon: WhatsAppIcon,
    description: 'API oficial para atendimento em escala via WhatsApp.',
    providers: [
      { id: 'twilio', name: 'Twilio' },
      { id: 'gupshup', name: 'GupShup' },
      { id: 'infobip', name: 'Infobip' },
    ]
  },
  {
    type: 'sms',
    title: 'SMS Marketing',
    icon: Layers,
    description: 'Envie notificações críticas e promoções via celular.',
    providers: [
      { id: 'zenvia', name: 'Zenvia' },
      { id: 'infobip', name: 'Infobip' },
    ]
  },
  {
    type: 'telegram',
    title: 'Telegram Bot',
    icon: Zap,
    description: 'Integração leve e poderosa para bots gratuitos.',
    providers: [
      { id: 'telegram', name: 'Telegram Bot API' }
    ]
  },
  {
    type: 'webchat',
    title: 'Webchat Widget',
    icon: Globe,
    description: 'Widget flutuante para seu site ou aplicação web.',
    providers: [
      { id: 'native', name: 'Webchat Nativo' }
    ]
  }
];

export default function ChannelsScreen() {
  const { orgId } = useParams();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [selectedChannelType, setSelectedChannelType] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string>('');

  const [channelName, setChannelName] = useState('');
  const [providerConfig, setProviderConfig] = useState('');
  const [selectedBotId, setSelectedBotId] = useState('');
  const [editingChannelId, setEditingChannelId] = useState<string | null>(null);
  const [businessHours, setBusinessHours] = useState<{
    enabled: boolean;
    schedule: Array<{ dayOfWeek: number; startTime: string; endTime: string; }>;
    outOfOfficeMessage: string;
  }>({
    enabled: false,
    schedule: [],
    outOfOfficeMessage: 'Estamos fora do horário de atendimento. Retornaremos em breve.'
  });

  const [page, setPage] = useState(1);
  const limit = 9;
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyWebhook = (url: string, channelId: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(channelId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const { data: botsRes } = useQuery({
    queryKey: ['bots', orgId, 'lookup'],
    queryFn: () => getAllBotsByOrganizationId(orgId ?? '', 1, 100),
    enabled: !!orgId,
  });

  const bots = botsRes?.data || [];

  const { data: channelsRes, isLoading } = useQuery({
    queryKey: ['channels', orgId, page, limit],
    queryFn: () => getChannelsService(orgId, page, limit),
    enabled: !!orgId,
  });

  const channels = channelsRes?.data || [];
  const meta = channelsRes?.meta;

  const createMutation = useMutation({
    mutationFn: (payload: any) => createChannelService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels', orgId] });
      setIsModalOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => updateChannelService(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels', orgId] });
      setIsModalOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteChannelService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels', orgId] });
    }
  });

  const resetForm = () => {
    setChannelName('');
    setProviderConfig('');
    setSelectedBotId('');
    setEditingChannelId(null);
    setSelectedChannelType(null);
    setSelectedProvider('');
    setBusinessHours({
      enabled: false,
      schedule: [],
      outOfOfficeMessage: 'Estamos fora do horário de atendimento. Retornaremos em breve.'
    });
  };

  const handleOpenAddModal = (type: string, provider: string) => {
    resetForm();
    setSelectedChannelType(type);
    setSelectedProvider(provider);
    setIsCatalogModalOpen(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (channel: Channel) => {
    setEditingChannelId(channel._id);
    setSelectedChannelType(channel.type);
    setSelectedProvider(channel.provider);
    setChannelName(channel.name || '');
    setProviderConfig(channel.config ? JSON.stringify(channel.config, null, 2) : '');
    setSelectedBotId(channel.botId || '');
    if (channel.businessHours) {
      setBusinessHours(channel.businessHours);
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!orgId || !selectedChannelType) return;

    let configObj = {};
    try {
      configObj = JSON.parse(providerConfig);
    } catch (e) {
      configObj = { credentials: providerConfig };
    }

    const payload = {
      name: channelName || `Canal ${selectedProvider}`,
      type: selectedChannelType,
      provider: selectedProvider,
      organizationId: orgId,
      botId: selectedBotId || undefined,
      config: configObj,
      businessHours
    };

    if (editingChannelId) {
      updateMutation.mutate({ id: editingChannelId, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="min-h-screen p-8 lg:p-12 relative overflow-hidden bg-transparent">
      {/* Ambient background decoration */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/20 blur-[120px] rounded-full -z-10" />

      <div className="max-w-[1600px] mx-auto space-y-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
                <Layout size={24} />
              </div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                Meus Canais
              </h1>
            </div>
            <p className="text-slate-500 font-medium ml-1">Gerencie suas integrações e fluxos de entrada de dados.</p>
          </div>

          <button
            onClick={() => setIsCatalogModalOpen(true)}
            className="premium-gradient text-white px-8 py-4 rounded-2xl shadow-lg shadow-indigo-100 flex items-center gap-3 transition-all hover:scale-105 active:scale-95 text-xs font-black uppercase tracking-widest"
          >
            <Plus size={20} />
            Conectar Novo Canal
          </button>
        </header>

        {/* Channels Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-card h-64 animate-pulse bg-slate-100/30" />
            ))}
          </div>
        ) : channels.length === 0 ? (
          <div className="glass-card p-20 text-center animate-in zoom-in duration-500">
            <div className="mx-auto w-24 h-24 bg-slate-50 rounded-[32px] flex items-center justify-center mb-8 border border-white shadow-inner">
              <Zap size={48} className="text-slate-200" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-3 tracking-tight">Nenhum canal ativo</h2>
            <p className="text-slate-400 font-medium max-w-sm mx-auto mb-10 text-sm italic">
              Conecte o WhatsApp ou Webchat para começar a receber mensagens.
            </p>
            <button
              onClick={() => setIsCatalogModalOpen(true)}
              className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
            >
              Conectar Primeiro Canal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {channels.map((channel: Channel, index: number) => {
              const typeConfig = channelTypeConfig[channel.type] || {
                name: 'Outro',
                icon: MessageCircle,
                color: '#6b7280',
                gradient: 'from-slate-400 to-slate-600',
                shadow: 'shadow-slate-100',
              };
              const Icon = typeConfig.icon;
              const bot = bots.find((b: any) => b._id === channel.botId);

              return (
                <div
                  key={channel._id}
                  className="glass-card group hover:shadow-2xl transition-all duration-500 animate-in fade-in zoom-in-95 overflow-hidden"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="p-8 pb-4">
                    <div className="flex justify-between items-start mb-6">
                      <div className={`p-4 rounded-2xl shadow-lg ${typeConfig.shadow} bg-gradient-to-br ${typeConfig.gradient} text-white group-hover:scale-110 transition-transform duration-500`}>
                        <Icon size={32} />
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border transition-colors ${channel.isActive ? 'bg-emerald-500/10 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                          {channel.isActive ? 'Em Operação' : 'Suspenso'}
                        </span>
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest font-mono">{channel.provider}</span>
                      </div>
                    </div>

                    <h3 className="text-2xl font-black text-slate-900 tracking-tighter truncate mb-2 group-hover:text-indigo-600 transition-colors">
                      {channel.name}
                    </h3>

                    <div className="flex items-center gap-2 mb-8">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-100">
                        <BotIcon size={14} className="text-indigo-500" />
                        {bot ? bot.name : 'Pipeline Desvinculada'}
                      </div>
                    </div>

                    <div className="bg-slate-950 rounded-2xl p-5 shadow-inner relative overflow-hidden group/code overflow-hidden">
                      <div className="absolute top-0 right-0 p-3 opacity-30 group-hover/code:opacity-100 transition-opacity">
                        <Cpu size={14} className="text-indigo-400" />
                      </div>
                      <div className="flex justify-between text-[9px] font-black text-slate-600 uppercase mb-3 tracking-widest">
                        <span>CONFIG_SNAPSHOT</span>
                        <Sparkles size={10} className="text-slate-800" />
                      </div>
                      <p className="text-[10px] font-mono text-indigo-400/80 truncate leading-relaxed">
                        {JSON.stringify(channel.config)}
                      </p>
                    </div>

                    {['twilio', 'zenvia', 'gupshup', 'infobip'].includes(channel.provider) && (
                      <div className="mt-4 p-3 bg-indigo-50/30 rounded-xl border border-indigo-100/30 flex items-center justify-between gap-3">
                        <div className="flex-1 overflow-hidden">
                          <div className="flex items-center gap-2 mb-1">
                            <LinkIcon size={10} className="text-indigo-400" />
                            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Webhook URL</span>
                          </div>
                          <input
                            readOnly
                            value={`${import.meta.env.PUBLIC_CHAT_API || 'http://localhost:5002'}/chat/webhooks/${channel.provider}/${channel._id}`}
                            className="w-full bg-transparent text-[10px] font-mono text-slate-400 outline-none cursor-text select-all"
                            onClick={(e) => (e.target as HTMLInputElement).select()}
                          />
                        </div>
                        <button
                          onClick={() => {
                            const url = `${import.meta.env.PUBLIC_CHAT_API || 'http://localhost:5002'}/chat/webhooks/${channel.provider}/${channel._id}`;
                            handleCopyWebhook(url, channel._id);
                          }}
                          className="p-2 hover:bg-white rounded-lg text-indigo-500 transition-all shadow-sm flex-shrink-0"
                          title="Copiar Webhook"
                        >
                          {copiedId === channel._id ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 px-8 py-5 bg-slate-50/50 backdrop-blur-sm border-t border-slate-100/50 flex justify-between items-center">
                    <button
                      onClick={() => {
                        if (window.confirm('Deseja realmente excluir este canal? Esta ação não pode ser desfeita.')) {
                          deleteMutation.mutate(channel._id);
                        }
                      }}
                      className="text-slate-300 hover:text-rose-500 transition-all p-2 hover:bg-white rounded-xl shadow-sm"
                      title="Excluir canal"
                    >
                      <Trash2 size={20} />
                    </button>

                    <button
                      onClick={() => handleOpenEditModal(channel)}
                      className="flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-[0.2em] hover:gap-4 transition-all"
                    >
                      Configurar Canal
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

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

        {/* Catalog Modal - Premium High Fidelity */}
        {isCatalogModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xl p-8 animate-in fade-in duration-300">
            <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-4xl overflow-hidden border border-white/40 animate-in zoom-in-95 duration-500">
              <div className="p-10 border-b border-slate-100/50 flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-indigo-600 mb-1">
                    <Sparkles size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Marketplace</span>
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Escolha o Ponto de Entrada</h3>
                </div>
                <button
                  onClick={() => setIsCatalogModalOpen(false)}
                  className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-10 grid grid-cols-1 lg:grid-cols-2 gap-10 max-h-[70vh] overflow-y-auto custom-scrollbar bg-slate-50/20">
                {providerCatalog.map((cat) => {
                  const CatIcon = cat.icon;
                  const config = channelTypeConfig[cat.type] || { gradient: 'from-slate-100 to-slate-200', shadow: '' };
                  return (
                    <div key={cat.type} className="space-y-6 bg-white p-8 rounded-[32px] border border-slate-100 shadow-premium group">
                      <div className="flex items-start gap-5">
                        <div className={`p-4 rounded-2xl bg-gradient-to-br ${config.gradient} text-white shadow-lg ${config.shadow} group-hover:scale-110 transition-transform duration-500`}>
                          <CatIcon size={28} />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">{cat.title}</span>
                          <p className="text-sm font-bold text-slate-500 leading-relaxed">{cat.description}</p>
                        </div>
                      </div>
                      <div className="grid gap-3">
                        {cat.providers.map((prov) => (
                          <button
                            key={prov.id}
                            onClick={() => handleOpenAddModal(cat.type, prov.id)}
                            className="w-full group/item text-left px-6 py-4 bg-slate-50 border border-transparent rounded-[20px] hover:border-indigo-600 hover:bg-white transition-all flex items-center justify-between"
                          >
                            <span className="font-black text-slate-700 uppercase text-[10px] tracking-widest group-hover/item:text-indigo-600 transition-colors">
                              {prov.name}
                            </span>
                            <div className="p-1.5 bg-white rounded-lg shadow-sm border border-slate-100 group-hover/item:border-indigo-100 group-hover/item:text-indigo-600 transition-all opacity-0 group-hover/item:opacity-100 translate-x-2 group-hover/item:translate-x-0">
                              <Plus size={14} />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setIsCatalogModalOpen(false)}
                  className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
                >
                  Voltar ao Painel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Configuration Modal - Premium High Fidelity */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-xl p-8 animate-in fade-in duration-300">
            <div className="bg-white rounded-[44px] shadow-2xl w-full max-w-xl overflow-hidden border border-white/40 animate-in zoom-in-95 duration-500 flex flex-col max-h-[90vh]">
              <div className="p-10 border-b border-slate-100/50 flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-indigo-600 mb-1">
                    <ShieldCheck size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Interface de Conexão</span>
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter">
                    {editingChannelId ? 'Ajustar Canal' : 'Nova Integração'}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[9px] font-black uppercase tracking-widest bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100 shadow-sm">
                      {selectedChannelType}
                    </span>
                    <ArrowRight size={12} className="text-slate-300" />
                    <span className="text-[9px] font-black uppercase tracking-widest bg-slate-50 text-slate-400 px-3 py-1 rounded-full border border-slate-100">
                      Provedor: {selectedProvider}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-10 space-y-10 overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Rótulo de Identificação</label>
                    <input
                      type="text"
                      value={channelName}
                      onChange={(e) => setChannelName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                      placeholder="Ex: WhatsApp Atendimento N1"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                      <BotIcon size={14} className="text-indigo-500" />
                      Bot de Orquestração
                    </label>
                    <div className="relative group">
                      <select
                        value={selectedBotId}
                        onChange={(e) => setSelectedBotId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-6 pr-12 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner appearance-none cursor-pointer"
                      >
                        <option value="">Selecione um agente autônomo...</option>
                        {bots.map((bot: any) => (
                          <option key={bot._id} value={bot._id}>
                            {bot.name}
                          </option>
                        ))}
                      </select>
                      <ChevronRight size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 rotate-90 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {editingChannelId && ['twilio', 'zenvia', 'gupshup', 'infobip'].includes(selectedProvider) && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-500">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                        <LinkIcon size={14} className="text-indigo-500" />
                        URL de Webhook (Callback)
                      </label>
                      <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-inner">
                        <input
                          readOnly
                          value={`${import.meta.env.PUBLIC_CHAT_API || 'http://localhost:5002'}/chat/webhooks/${selectedProvider}/${editingChannelId}`}
                          className="flex-1 bg-transparent text-[10px] font-mono text-slate-500 outline-none select-all"
                          onClick={(e) => (e.target as HTMLInputElement).select()}
                        />
                        <button
                          onClick={() => {
                            const url = `${import.meta.env.PUBLIC_CHAT_API || 'http://localhost:5002'}/chat/webhooks/${selectedProvider}/${editingChannelId}`;
                            handleCopyWebhook(url, editingChannelId!);
                          }}
                          className={`p-2 rounded-xl transition-all shadow-sm flex items-center gap-2 ${copiedId === editingChannelId ? 'bg-emerald-500 text-white' : 'bg-white text-indigo-600 hover:scale-105'
                            }`}
                        >
                          {copiedId === editingChannelId ? (
                            <>
                              <Check size={14} />
                              <span className="text-[9px] font-black uppercase">Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={14} />
                              <span className="text-[9px] font-black uppercase tracking-widest">Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-400 italic ml-1">
                        Use esta URL no painel do seu provedor para integrar as mensagens.
                      </p>
                    </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Credenciais & Metadata (JSON)</label>
                    <a href="#" className="text-[9px] font-black text-indigo-600 hover:underline flex items-center gap-1 uppercase tracking-widest">
                      Documentação API <ExternalLink size={10} />
                    </a>
                  </div>
                  <div className="bg-slate-950 rounded-[32px] p-6 shadow-2xl relative overflow-hidden group/editor">
                    <div className="absolute top-0 right-0 p-4 opacity-50 group-hover/editor:opacity-100 transition-opacity">
                      <Cpu size={16} className="text-indigo-400" />
                    </div>
                    <textarea
                      value={providerConfig}
                      onChange={(e) => setProviderConfig(e.target.value)}
                      rows={6}
                      className="w-full bg-transparent text-indigo-400 text-xs font-mono outline-none resize-none leading-relaxed tracking-tight active:ring-0 focus:ring-0 border-none"
                      placeholder={selectedProvider === 'twilio' ? '{\n  "accountSid": "...",\n  "authToken": "..."\n}' : 'Insira as chaves JSON do provedor aqui...'}
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100/50">
                  <div className="bg-indigo-50/30 rounded-3xl p-6 border border-indigo-100/40">
                    <BusinessHoursPicker
                      value={businessHours}
                      onChange={setBusinessHours}
                    />
                  </div>
                </div>
              </div>

              <div className="p-10 bg-slate-50/50 backdrop-blur-sm border-t border-slate-100/50 flex justify-end gap-6">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
                >
                  Descartar
                </button>
                <button
                  onClick={handleSave}
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="premium-gradient text-white px-10 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-indigo-100/50 flex items-center gap-3 transition-all hover:scale-105"
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : <Zap size={18} />}
                  {editingChannelId ? 'Sincronizar Canal' : 'Estabelecer Conexão'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
