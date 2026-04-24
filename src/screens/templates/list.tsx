import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Edit2, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getTemplatesService,
  createTemplateService,
  updateTemplateService,
  deleteTemplateService,
} from '../../services/templates/templates.service';
import type { MessageTemplate, CreateMessageTemplatePayload } from '../../types/templates/template';

export default function TemplatesScreen() {
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [channelType, setChannelType] = useState('SMS');

  // Novos campos para integração com provedores
  const [provider, setProvider] = useState('');
  const [providerTemplateName, setProviderTemplateName] = useState('');
  const [providerLanguage, setProviderLanguage] = useState('');
  const [providerParamOrder, setProviderParamOrder] = useState('');

  const [page, setPage] = useState(1);
  const limit = 12;

  const { data: templatesRes, isLoading } = useQuery({
    queryKey: ['templates', page, limit],
    queryFn: () => getTemplatesService(page, limit),
  });

  const templates = templatesRes?.data || [];
  const meta = templatesRes?.meta;

  const createMutation = useMutation({
    mutationFn: (payload: CreateMessageTemplatePayload) => createTemplateService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateMessageTemplatePayload> }) =>
      updateTemplateService(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTemplateService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });

  const openModalForCreate = () => {
    setEditingId(null);
    setName('');
    setContent('');
    setChannelType('SMS');
    setProvider('');
    setProviderTemplateName('');
    setProviderLanguage('');
    setProviderParamOrder('');
    setIsModalOpen(true);
  };

  const openModalForEdit = (template: MessageTemplate) => {
    setEditingId(template._id);
    setName(template.name);
    setContent(template.content);
    setChannelType(template.channelType || 'SMS');
    setProvider(template.provider || '');
    setProviderTemplateName(template.providerTemplateName || '');
    setProviderLanguage(template.providerLanguage || '');
    setProviderParamOrder((template.providerParamOrder || []).join(','));
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSave = () => {
    const payload: CreateMessageTemplatePayload = {
      name,
      content,
      channelType,
      provider: provider || undefined,
      providerTemplateName: providerTemplateName || undefined,
      providerLanguage: providerLanguage || undefined,
      providerParamOrder: providerParamOrder
        ? providerParamOrder.split(',').map((s) => s.trim()).filter(Boolean)
        : undefined,
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="text-blue-600 dark:text-blue-400" />
            Templates de Mensagem
          </h1>
          <p className="text-gray-600 dark:text-slate-400 mt-1">
            Crie e gerencie textos base para campanhas e respostas ativas.
          </p>
        </div>
        <button
          onClick={openModalForCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium shadow-sm"
        >
          <Plus size={20} />
          Novo Template
        </button>
      </div>

      {isLoading ? (
        <p>Carregando templates...</p>
      ) : templates.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhum template encontrado</h3>
          <p className="text-gray-500">Você ainda não configurou nenhum template.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div key={template._id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm relative group hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-lg">{template.name}</h3>
                    <span className="text-xs font-mono px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {template.channelType || 'SMS'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openModalForEdit(template)} className="text-gray-400 hover:text-blue-600 transition-colors">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => deleteMutation.mutate(template._id)} className="text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-slate-400 line-clamp-3 mb-2" title={template.content}>
                {template.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {meta && meta.pageCount > 1 && (
        <div className="flex justify-center items-center gap-4 mt-12 animate-in fade-in duration-700">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm disabled:opacity-50 active:scale-95"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm">
             <span className="text-xs font-bold text-gray-500">
               Página {page} de {meta.pageCount}
             </span>
          </div>
          <button
            onClick={() => setPage(p => Math.min(meta.pageCount, p + 1))}
            disabled={page === meta.pageCount}
            className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm disabled:opacity-50 active:scale-95"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingId ? 'Editar Template' : 'Novo Template'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-slate-300">Nome do Template</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Cobrança SMS"
                    className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-slate-300">Canal</label>
                  <select
                    value={channelType}
                    onChange={(e) => setChannelType(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="SMS">SMS</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="EMAIL">E-mail</option>
                  </select>
                </div>
              </div>

              {/* Campos extras para provedores */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-slate-300">Provider (opcional)</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Nenhum</option>
                    <option value="gupshup">Gupshup</option>
                    <option value="twilio">Twilio</option>
                    <option value="infobip">Infobip</option>
                    <option value="zenvia">Zenvia</option>
                  </select>
                </div>
                {provider === 'gupshup' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-slate-300">Nome do Template (Gupshup)</label>
                      <input
                        type="text"
                        value={providerTemplateName}
                        onChange={(e) => setProviderTemplateName(e.target.value)}
                        placeholder="Ex: CONFIRMA_AGENDAMENTO"
                        className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-slate-300">Idioma (ex: pt_BR)</label>
                      <input
                        type="text"
                        value={providerLanguage}
                        onChange={(e) => setProviderLanguage(e.target.value)}
                        placeholder="pt_BR"
                        className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-slate-300">Ordem dos Parâmetros</label>
                      <input
                        type="text"
                        value={providerParamOrder}
                        onChange={(e) => setProviderParamOrder(e.target.value)}
                        placeholder="Ex: nome,cpf"
                        className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <p className="text-xs text-gray-500 mt-1">Separe por vírgula, na ordem dos placeholders do template aprovado.</p>
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-slate-300">Conteúdo da Mensagem</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Olá {{nome}}, sua fatura no valor de {{valor}} vence hoje."
                  rows={6}
                  className="w-full p-2.5 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">Use as chaves {'{{variavel}}'} para dados dinâmicos que virão do seu CSV/Campanha.</p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800/50">
              <button
                onClick={closeModal}
                className="px-4 py-2 font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={createMutation.isPending || updateMutation.isPending || !name || !content}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {editingId ? 'Atualizar' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
