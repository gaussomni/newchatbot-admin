import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { Megaphone, Plus, FileSpreadsheet, X, Upload } from 'lucide-react';
import Papa from 'papaparse';

import { getCampaignsService, createCampaignService, getCampaignService, deleteCampaignService, getCampaignReportService } from '../../services/campaigns/campaigns.service';
import { getChannelsService } from '../../services/channels/channels.service';
import { getFlowsService } from '../../services/flows/flows.service';
import { getTemplatesService } from '../../services/templates/templates.service';
import useOrg from '../../hooks/useOrg';
import { formatDateTime } from '../../helpers';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { Campaign, CreateCampaignPayload } from '../../types/campaigns/campaign';

export default function CampaignsScreen() {
  const { orgId: contextOrgId } = useOrg();
  const { orgId: routeOrgId } = useParams();
  const orgId = contextOrgId || routeOrgId;
  
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [channelId, setChannelId] = useState('');
  const [flowId, setFlowId] = useState('');
  const [templateId, setTemplateId] = useState('');
  
  const [csvData, setCsvData] = useState<any[]>([]);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [phoneColumn, setPhoneColumn] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAtValue, setScheduledAtValue] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [page, setPage] = useState(1);
  const limit = 12;

  const { data: campaignsRes, isLoading } = useQuery({
    queryKey: ['campaigns', orgId, page, limit],
    queryFn: () => getCampaignsService(orgId as string, page, limit),
  });

  const campaigns = campaignsRes?.data || [];
  const meta = campaignsRes?.meta;

  const [selectedDetailsId, setSelectedDetailsId] = useState<string | null>(null);

  const { data: selectedCampaign, isLoading: isDetailsLoading } = useQuery({
    queryKey: ['campaign-details', selectedDetailsId],
    queryFn: () => getCampaignService(selectedDetailsId as string),
    enabled: !!selectedDetailsId,
  });

  const { data: reportData, isLoading: isReportLoading } = useQuery({
    queryKey: ['campaign-report', selectedDetailsId],
    queryFn: () => getCampaignReportService(selectedDetailsId as string),
    enabled: !!selectedDetailsId && !!isModalOpen === false, // Only when looking at details
  });

  const [showReport, setShowReport] = useState(false);

  const { data: channelsRes } = useQuery({
    queryKey: ['channels', orgId, 'lookup'],
    queryFn: () => getChannelsService(orgId as string, 1, 100),
    enabled: !!orgId,
  });

  const channels = channelsRes?.data || [];

  const { data: flows = [] } = useQuery({
    queryKey: ['flows', orgId],
    queryFn: () => getFlowsService(orgId as string),
    enabled: !!orgId,
  });

  const { data: templatesRes } = useQuery({
    queryKey: ['templates', 'lookup'],
    queryFn: () => getTemplatesService(1, 100),
  });

  const templates = templatesRes?.data || [];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCampaignService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      if (selectedDetailsId) setSelectedDetailsId(null);
    },
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Deseja realmente excluir esta campanha? Esta ação é irreversível.')) {
      deleteMutation.mutate(id);
    }
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateCampaignPayload) => createCampaignService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      alert('Campanha criada com sucesso!');
      closeModal();
    },
    onError: (err: any) => {
      console.error('Erro ao criar campanha:', err);
      alert('Erro ao criar campanha: ' + (err.response?.data?.message || err.message));
    }
  });

  const openModalForCreate = () => {
    setName('');
    setChannelId('');
    setFlowId('');
    setTemplateId('');
    setCsvData([]);
    setCsvHeaders([]);
    setPhoneColumn('');
    setIsScheduled(false);
    setScheduledAtValue('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as any[];
        if (data.length > 0) {
          const headers = Object.keys(data[0]);
          setCsvHeaders(headers);
          setCsvData(data);
          
          const possiblePhoneCols = headers.filter(h => 
            /telefone|celular|numero|phone|whatsapp|destino/i.test(h)
          );
          if (possiblePhoneCols.length > 0) {
            setPhoneColumn(possiblePhoneCols[0]);
          } else {
            setPhoneColumn(headers[0]);
          }
        }
      }
    });
  };

  const handleSave = () => {
    if (!name || !channelId || csvData.length === 0 || !phoneColumn) {
      alert('Preencha os campos obrigatórios e mapeie a coluna de telefone.');
      return;
    }

    const processedData = csvData.map(row => {
      const newRow = { ...row };
      newRow.destination_phone = row[phoneColumn];
      return newRow;
    });

    const payload: CreateCampaignPayload = {
      name,
      organizationId: orgId as string,
      channelId,
      flowId: flowId || undefined,
      templateId: templateId || undefined,
      data: processedData,
      scheduledAt: isScheduled && scheduledAtValue ? new Date(scheduledAtValue).toISOString() : undefined,
    };

    createMutation.mutate(payload);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
             <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100/50 shadow-sm">
                <Megaphone size={28} />
             </div>
             Campanhas de Disparo
          </h1>
          <p className="text-slate-500 font-medium text-sm ml-1">
            Engaje sua audiência proativamente com disparos inteligentes em massa.
          </p>
        </div>
        <button
          onClick={openModalForCreate}
          className="premium-gradient text-white px-8 py-4 rounded-2xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95 font-bold text-sm shadow-xl shadow-indigo-100"
        >
          <Plus size={22} />
          Nova Campanha
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {[1, 2, 3].map(i => (
              <div key={i} className="glass-card p-8 h-64 animate-pulse bg-slate-50/50" />
           ))}
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-24 glass-card border-dashed">
          <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
             <Megaphone size={40} className="text-slate-300" />
          </div>
          <h3 className="text-2xl font-bold text-slate-700 tracking-tight mb-2">Nenhuma campanha ativa</h3>
          <p className="text-slate-400 font-medium max-w-sm mx-auto">Importe seus contatos via CSV e inicie sua primeira automação de disparos.</p>
          <button 
            onClick={openModalForCreate}
            className="mt-8 px-8 py-3 bg-white text-indigo-600 font-bold rounded-2xl border border-indigo-100 shadow-sm hover:bg-indigo-50 transition-all"
          >
            Começar agora
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {campaigns.map((camp) => (
            <div key={camp._id} className="glass-card group hover:scale-[1.02] transition-all duration-500 border-transparent hover:border-white/80 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[80px] group-hover:bg-indigo-500/10 transition-colors" />
              <div className="p-8">
                <div className="flex justify-between items-start mb-8">
                   <div className="space-y-1">
                      <h3 className="text-xl font-bold text-slate-800 tracking-tight leading-tight">{camp.name}</h3>
                      <div className="flex items-center gap-2">
                         <span className={`w-2 h-2 rounded-full animate-pulse ${
                            camp.status === 'COMPLETED' ? 'bg-emerald-400 shadow-sm shadow-emerald-200' :
                            camp.status === 'PROCESSING' ? 'bg-amber-400 shadow-sm shadow-amber-200' :
                            camp.status === 'FAILED' ? 'bg-rose-500 shadow-sm shadow-rose-200' :
                            'bg-slate-300'
                         }`} />
                         <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                           {camp.status === 'COMPLETED' ? 'Finalizada' : camp.status === 'PROCESSING' ? 'Processando' : camp.status === 'FAILED' ? 'Falha' : 'Rascunho'}
                         </span>
                      </div>
                   </div>
                   <div className="p-3 bg-white rounded-2xl shadow-premium group-hover:rotate-6 transition-transform">
                      <Megaphone size={20} className="text-indigo-500" />
                   </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 border border-slate-100/50">
                     <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Destinatários</span>
                     <span className="text-sm font-black text-slate-700">{camp.recipientsCount ?? 0}</span>
                  </div>
                  <div className="flex items-center p-3">
                     <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest leading-none mb-1">Criada em</span>
                        <span className="text-[13px] font-bold text-slate-500">{formatDateTime(camp.createdAt)}</span>
                     </div>
                  </div>
                </div>
                <div className="mt-8 flex gap-3">
                   <button 
                     onClick={() => { setSelectedDetailsId(camp._id); setShowReport(false); }}
                     className="flex-1 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all"
                   >
                     Ver Detalhes
                   </button>
                   <button 
                     onClick={() => handleDelete(camp._id)}
                     disabled={deleteMutation.isPending}
                     className="p-3 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-2xl transition-all disabled:opacity-50"
                   >
                      <X size={18} />
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {meta && meta.pageCount > 1 && (
        <div className="mt-12 flex justify-center items-center gap-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm disabled:opacity-50"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">
            Página {meta.page} de {meta.pageCount}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(meta.pageCount, p + 1))}
            disabled={page === meta.pageCount}
            className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm disabled:opacity-50"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      {selectedDetailsId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedDetailsId(null)} />
          <div className="bg-white max-w-4xl w-full max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden relative z-10 animate-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">Detalhes da Campanha</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  {isDetailsLoading ? 'Carregando dados...' : selectedCampaign?.name}
                </p>
              </div>
              <button onClick={() => setSelectedDetailsId(null)} className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30 custom-scrollbar">
               {isDetailsLoading ? (
                 <div className="flex flex-col items-center justify-center h-48 text-slate-400 gap-4">
                    <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Buscando dados...</span>
                 </div>
               ) : selectedCampaign ? (
                 <div className="space-y-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                       <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</span>
                          <span className="text-lg font-bold text-indigo-600">{selectedCampaign.status}</span>
                       </div>
                       <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Criação</span>
                          <span className="text-sm font-bold text-slate-700 mt-0.5">{formatDateTime(selectedCampaign.createdAt)}</span>
                       </div>
                       <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Agendamento</span>
                          <span className="text-sm font-bold text-slate-700 mt-0.5">
                            {selectedCampaign.scheduledAt ? formatDateTime(selectedCampaign.scheduledAt) : 'Imediato'}
                          </span>
                       </div>
                       <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Dests</span>
                          <span className="text-lg font-bold text-slate-800">{selectedCampaign.data?.length || 0}</span>
                       </div>
                    </div>

                    <div className="flex items-center justify-between">
                       <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                          <div className="w-1.5 h-6 premium-gradient rounded-full"></div>
                          {showReport ? 'Relatório de Engajamento' : 'Lista de Destinatários'}
                       </h3>
                       <div className="flex gap-2">
                          <button
                            onClick={() => setShowReport(!showReport)}
                            className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border ${showReport ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-400 border-slate-100 hover:bg-slate-50'}`}
                          >
                            {showReport ? 'Ver Destinos' : '📊 Ver Resultados'}
                          </button>
                          {showReport && reportData?.data && (
                             <button
                               onClick={() => {
                                 const headers = ['Telefone', 'Respondeu', 'Status', 'Eventos', 'Data Envio'];
                                 const rows = reportData.data.map((r: any) => [
                                   r.phone,
                                   r.responded ? 'Sim' : 'Não',
                                   r.status,
                                   (r.events || []).map((ev: any) => {
                                      if (typeof ev === 'object' && ev !== null) {
                                        return `${ev.name || 'Evento'}: ${ev.value || ''}`;
                                      }
                                      return String(ev);
                                    }).join('; '),
                                   new Date(r.createdAt || r.lastInteractionAt).toLocaleString()
                                 ]);

                                 const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
                                 const link = document.createElement("a");
                                 link.setAttribute("href", encodeURI(csvContent));
                                 link.setAttribute("download", `relatorio_${selectedCampaign.name}.csv`);
                                 document.body.appendChild(link);
                                 link.click();
                               }}
                               className="px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 transition-all flex items-center gap-2"
                             >
                               📥 Exportar CSV
                             </button>
                          )}
                       </div>
                    </div>

                    {!showReport ? (
                      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-50 bg-slate-50/50">
                          <h4 className="text-xs font-black text-slate-600 uppercase tracking-widest">Preview de Destinatários</h4>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                          <table className="w-full text-left text-sm border-collapse">
                            <thead className="bg-white sticky top-0 shadow-sm">
                              <tr className="border-b border-slate-100">
                                <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Telefone</th>
                                <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Variáveis Lidas</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {(selectedCampaign.data || []).slice(0, 200).map((row: any, i: number) => (
                                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                  <td className="px-6 py-3 font-medium text-slate-700">{row.destination_phone || 'Desconhecido'}</td>
                                  <td className="px-6 py-3 text-right">
                                     <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                                        {Object.keys(row).length - 1} chaves
                                     </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                       <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                          <div className="overflow-x-auto">
                             <table className="w-full text-left border-collapse">
                                <thead>
                                   <tr className="bg-slate-50 border-b border-slate-100">
                                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contato</th>
                                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Interagiu?</th>
                                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Eventos de Negócio</th>
                                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                   </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                   {isReportLoading ? (
                                      <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Carregando...</td></tr>
                                   ) : reportData?.data?.length === 0 ? (
                                      <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Nenhuma interação registrada.</td></tr>
                                   ) : reportData?.data?.map((row: any, idx: number) => (
                                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                         <td className="px-6 py-4 font-bold text-slate-700">{row.phone}</td>
                                         <td className="px-6 py-4 text-center">
                                            {row.responded ? (
                                               <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-600 text-[10px] font-black uppercase">Sim</span>
                                            ) : (
                                               <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-400 text-[10px] font-black uppercase">Não</span>
                                            )}
                                         </td>
                                         <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                               {(row.events || []).map((ev: any, i: number) => {
                                                   const isObj = typeof ev === 'object' && ev !== null;
                                                   const name = isObj ? String(ev.name || 'Evento') : String(ev);
                                                   const value = isObj ? String(ev.value || '') : '';
                                                   
                                                   return (
                                                      <span key={i} className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-500 text-[9px] font-bold border border-indigo-100 italic">
                                                         <span className="not-italic mr-1">{name}:</span>
                                                         <span className="text-slate-500">{value}</span>
                                                      </span>
                                                   );
                                                })}
                                                {(!row.events || !row.events.length) && <span className="text-[10px] text-slate-300 italic">-</span>}
                                            </div>
                                         </td>
                                         <td className="px-6 py-4 text-[11px] font-bold text-slate-500">{row.status}</td>
                                      </tr>
                                   ))}
                                </tbody>
                             </table>
                          </div>
                       </div>
                    )}
                 </div>
               ) : (
                 <div className="text-center py-12 text-slate-400 font-bold">Campanha não encontrada.</div>
               )}
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={closeModal} />
          <div className="glass-card !bg-white/95 w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 shadow-2xl relative z-10 border-white flex flex-col">
            <div className="px-8 py-6 border-b border-slate-100/60 flex justify-between items-center bg-white/50">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Nova Campanha</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Configuração de Disparo Ativo</p>
              </div>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar flex-1">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Identificação da Campanha</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Disparo Black Friday 2024"
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Canal de Origem</label>
                  <select
                    value={channelId}
                    onChange={(e) => setChannelId(e.target.value)}
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Selecione um canal...</option>
                    {channels.map((c: any) => (
                      <option key={c._id} value={c._id}>{c.name} ({c.provider})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Bot (Fluxo de Automação)</label>
                  <select
                    value={flowId}
                    onChange={(e) => setFlowId(e.target.value)}
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none appearance-none"
                  >
                    <option value="">Sem Automação (Apenas envio)</option>
                    {flows.map((f: any) => (
                      <option key={f._id} value={f._id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Template HTML/WhatsApp (Opcional)</label>
                <select
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none appearance-none cursor-pointer"
                >
                  <option value="">Sem template customizado</option>
                  {templates.map((t: any) => (
                    <option key={t._id} value={t._id}>{t.name} ({t.channelType})</option>
                  ))}
                </select>
              </div>

              <div className="pt-4">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1 mb-3 block">Base de Contatos (CSV)</label>
                {!csvData.length ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 rounded-[2rem] p-12 text-center cursor-pointer hover:bg-indigo-50/30 hover:border-indigo-200 transition-all group overflow-hidden relative"
                  >
                    <div className="relative z-10">
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-premium flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="text-indigo-500" size={32} />
                      </div>
                      <p className="text-slate-600 font-bold mb-1">Clique ou arraste o arquivo CSV</p>
                      <p className="text-[11px] text-slate-400 font-medium uppercase tracking-widest">Limite de 50.000 linhas por disparo</p>
                    </div>
                    <input type="file" accept=".csv" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/50 p-6 rounded-[2rem] flex items-center justify-between border border-emerald-100/50 shadow-sm animate-in zoom-in-95 duration-300">
                      <div className="flex items-center gap-4">
                         <div className="p-3 bg-white rounded-2xl text-emerald-500 shadow-sm"><FileSpreadsheet size={24} /></div>
                        <div>
                          <p className="text-emerald-800 font-bold text-sm">Base de Dados Conectada</p>
                          <p className="text-xs text-emerald-600 font-medium flex items-center gap-1.5 mt-0.5">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                            {csvData.length} registros prontos para disparo.
                          </p>
                        </div>
                      </div>
                      <button onClick={() => { setCsvData([]); setCsvHeaders([]); }} className="text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:text-emerald-700 bg-white px-4 py-2 rounded-xl shadow-sm transition-all">Trocar Base</button>
                    </div>

                    <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100/50">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">Mapeamento: Coluna de Telefone (E.164)</label>
                      <select
                        value={phoneColumn}
                        onChange={(e) => setPhoneColumn(e.target.value)}
                        className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-100 focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none"
                      >
                        <option value="">Selecione a coluna...</option>
                        {csvHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>

                      {phoneColumn && (
                        <div className="mt-6 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Preview do Mapeamento (Exemplo)</p>
                           <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                              <table className="w-full text-left text-[11px]">
                                <thead className="bg-slate-50/50">
                                  <tr>
                                    <th className="px-4 py-2 text-slate-400 font-bold uppercase tracking-tight">Dado Original ({phoneColumn})</th>
                                    <th className="px-4 py-2 text-indigo-500 font-bold uppercase tracking-tight">Capturado</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                  {csvData.slice(0, 3).map((row, idx) => (
                                    <tr key={idx}>
                                      <td className="px-4 py-2 text-slate-600 font-medium">{row[phoneColumn] || <span className="text-rose-400">Vazio</span>}</td>
                                      <td className="px-4 py-2 text-indigo-600 font-bold">
                                        {row[phoneColumn] ? row[phoneColumn].toString().replace(/[^0-9]/g, '') : <span className="text-rose-400">Desconhecido</span>}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                           </div>
                        </div>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2">
                         {csvHeaders.filter(h => h !== phoneColumn).map(h => (
                            <span key={h} className="text-[9px] font-black uppercase tracking-tighter bg-indigo-50 text-indigo-400 px-2.5 py-1 rounded-lg">Var: {h}</span>
                         ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 space-y-4">
                <div className="flex items-center gap-3 ml-1">
                  <input type="checkbox" id="isScheduled" checked={isScheduled} onChange={(e) => setIsScheduled(e.target.checked)} className="w-5 h-5 rounded border-slate-200 text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
                  <label htmlFor="isScheduled" className="text-sm font-bold text-slate-700 cursor-pointer">Agendar disparo para horário específico</label>
                </div>
                {isScheduled && (
                  <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Data e Hora do Disparo</label>
                    <input type="datetime-local" value={scheduledAtValue} onChange={(e) => setScheduledAtValue(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none" />
                  </div>
                )}
              </div>
            </div>

            <div className="px-8 py-6 border-t border-slate-100/60 flex justify-end gap-4 bg-white/50">
              <button onClick={closeModal} className="px-6 py-3 rounded-xl font-bold text-sm text-slate-400 hover:bg-slate-100 transition-all">Cancelar</button>
              <button onClick={handleSave} disabled={createMutation.isPending || !name || !channelId || !csvData.length} className="premium-gradient text-white px-8 py-3 rounded-2xl font-black text-[12px] uppercase tracking-widest shadow-xl shadow-indigo-100 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-2">
                {createMutation.isPending ? 'Enviando...' : <><Megaphone size={18} />Iniciar Disparo</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
