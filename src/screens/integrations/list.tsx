import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { Plug, Plus, Edit2, Trash2, X, Database, Server, Lock, User } from 'lucide-react';
import {
  getIntegrationsService,
  createIntegrationService,
  updateIntegrationService,
  deleteIntegrationService,
} from '../../services/integrations/integrations.service';
import type { Integration, CreateIntegrationPayload } from '../../types/integrations/integration';

export default function IntegrationsScreen() {
  const { orgId } = useParams();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Common fields
  const [name, setName] = useState('');
  const [type, setType] = useState<'HTTP' | 'DATABASE'>('HTTP');

  // HTTP fields
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'>('GET');
  const [url, setUrl] = useState('');
  const [authType, setAuthType] = useState<'None' | 'Bearer' | 'Basic' | 'ApiKey'>('None');
  const [authToken, setAuthToken] = useState('');
  const [bodyTemplate, setBodyTemplate] = useState('');

  // DATABASE fields
  const [dbDriver, setDbDriver] = useState<'postgres' | 'mysql' | 'mssql' | 'mongodb'>('postgres');
  const [dbHost, setDbHost] = useState('');
  const [dbPort, setDbPort] = useState(5432);
  const [dbUser, setDbUser] = useState('');
  const [dbPass, setDbPass] = useState('');
  const [dbName, setDbName] = useState('');
  const [dbSsl, setDbSsl] = useState(false);

  const { data: integrations = [], isLoading } = useQuery({
    queryKey: ['integrations', orgId],
    queryFn: () => getIntegrationsService(orgId as string),
    enabled: !!orgId,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateIntegrationPayload) => createIntegrationService(orgId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations', orgId] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateIntegrationPayload> }) =>
      updateIntegrationService(orgId as string, id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations', orgId] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteIntegrationService(orgId as string, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations', orgId] });
    },
  });

  const openModalForCreate = () => {
    setEditingId(null);
    setName('');
    setType('HTTP');
    setMethod('GET');
    setUrl('');
    setAuthType('None');
    setAuthToken('');
    setBodyTemplate('');
    setDbDriver('postgres');
    setDbHost('');
    setDbPort(5432);
    setDbUser('');
    setDbPass('');
    setDbName('');
    setDbSsl(false);
    setIsModalOpen(true);
  };

  const openModalForEdit = (integration: Integration) => {
    setEditingId(integration._id);
    setName(integration.name);
    setType(integration.type || 'HTTP');
    setMethod(integration.method || 'GET');
    setUrl(integration.url || '');
    setAuthType(integration.auth?.type || 'None');
    setAuthToken(integration.auth?.token || integration.auth?.apiKey || '');
    setBodyTemplate(integration.bodyTemplate || '');

    if (integration.dbConfig) {
      setDbDriver(integration.dbConfig.driver);
      setDbHost(integration.dbConfig.host);
      setDbPort(integration.dbConfig.port);
      setDbUser(integration.dbConfig.username);
      setDbPass(integration.dbConfig.password || '');
      setDbName(integration.dbConfig.databaseName);
      setDbSsl(integration.dbConfig.ssl || false);
    }
    
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSave = () => {
    const payload: any = {
      name,
      type,
    };

    if (type === 'HTTP') {
      payload.method = method;
      payload.url = url;
      payload.auth = {
        type: authType,
        token: authType === 'Bearer' ? authToken : undefined,
        apiKey: authType === 'ApiKey' ? authToken : undefined,
      };
      payload.headers = [];
      payload.bodyTemplate = bodyTemplate || undefined;
    } else {
      payload.method = 'GET';
      payload.url = 'http://database-connection'; 
      payload.dbConfig = {
        driver: dbDriver,
        host: dbHost,
        port: dbPort,
        username: dbUser,
        password: dbPass,
        databaseName: dbName,
        ssl: dbSsl,
      };
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
             <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100/50 shadow-sm">
                <Plug size={28} />
             </div>
             Integrações & APIs
          </h1>
          <p className="text-slate-500 font-medium text-sm ml-1">
            Conecte seu bot a bancos de dados externos e serviços REST com segurança máxima.
          </p>
        </div>
        <button
          onClick={openModalForCreate}
          className="premium-gradient text-white px-8 py-4 rounded-2xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95 font-bold text-sm shadow-xl shadow-indigo-100"
        >
          <Plus size={22} />
          Nova Integração
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {[1, 2, 3].map(i => (
              <div key={i} className="glass-card p-8 h-64 animate-pulse bg-slate-50/50" />
           ))}
        </div>
      ) : integrations.length === 0 ? (
        <div className="text-center py-24 glass-card border-dashed">
          <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
             <Plug size={40} className="text-slate-300" />
          </div>
          <h3 className="text-2xl font-bold text-slate-700 tracking-tight mb-2">Conexão Pendente</h3>
          <p className="text-slate-400 font-medium max-w-sm mx-auto">Você ainda não possui conectores configurados. Comece integrando seu CRM ou Banco de Dados.</p>
          <button 
            onClick={openModalForCreate}
            className="mt-8 px-8 py-3 bg-white text-indigo-600 font-bold rounded-2xl border border-indigo-100 shadow-sm hover:bg-indigo-50 transition-all"
          >
            Configurar Primeiro Conector
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {integrations.map((integration) => (
            <div key={integration._id} className="glass-card group hover:scale-[1.02] transition-all duration-500 border-transparent hover:border-white/80 overflow-hidden relative">
              <div className={`absolute top-0 right-0 w-32 h-32 blur-[80px] transition-colors ${
                integration.type === 'DATABASE' ? 'bg-amber-500/5 group-hover:bg-amber-500/10' : 'bg-indigo-500/5 group-hover:bg-indigo-500/10'
              }`} />
              
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                   <div className="flex items-center gap-4">
                      <div className={`p-4 rounded-2xl shadow-premium group-hover:rotate-6 transition-transform ${
                        integration.type === 'DATABASE' ? 'bg-amber-50 text-amber-500 border border-amber-100' : 'bg-indigo-50 text-indigo-500 border border-indigo-100'
                      }`}>
                         {integration.type === 'DATABASE' ? <Database size={24} /> : <Server size={24} />}
                      </div>
                      <div className="space-y-0.5">
                         <h3 className="text-lg font-bold text-slate-800 tracking-tight truncate max-w-[150px]">{integration.name}</h3>
                         <span className={`text-[10px] font-black uppercase tracking-widest ${
                            integration.type === 'DATABASE' ? 'text-amber-500' : 'text-indigo-500'
                         }`}>
                           {integration.type || 'HTTP API'}
                         </span>
                      </div>
                   </div>
                   <div className="flex gap-1">
                      <button onClick={() => openModalForEdit(integration)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => { if(window.confirm('Excluir integração?')) deleteMutation.mutate(integration._id); }} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                        <Trash2 size={16} />
                      </button>
                   </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100/60">
                  {integration.type === 'DATABASE' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100/50">
                         <span className="text-[9px] font-bold text-slate-300 uppercase block mb-1 tracking-widest">Host</span>
                         <span className="text-xs font-bold text-slate-600 truncate block">{integration.dbConfig?.host}</span>
                      </div>
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100/50">
                         <span className="text-[9px] font-bold text-slate-300 uppercase block mb-1 tracking-widest">Driver</span>
                         <span className="text-xs font-bold text-slate-600 truncate block uppercase">{integration.dbConfig?.driver}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/50 overflow-hidden">
                       <span className="text-[9px] font-bold text-slate-300 uppercase block mb-1 tracking-widest">Endpoint URL</span>
                       <span className="text-xs font-bold text-slate-600 truncate block break-all">{integration.url}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between px-1">
                     <div className="flex items-center gap-2">
                        <Lock size={12} className="text-slate-300" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                           {integration.type === 'DATABASE' ? 'Encrypted' : `Auth: ${integration.auth?.type || 'None'}`}
                        </span>
                     </div>
                     <span className="text-[10px] font-black text-indigo-500/50 uppercase tracking-tighter">ID: {integration._id.slice(-6)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Premium Integration Modal Overhaul */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={closeModal} />
          <div className="glass-card !bg-white/95 w-full max-w-3xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 shadow-2xl relative z-10 border-white flex flex-col my-8">
            <div className="px-8 py-6 border-b border-slate-100/60 flex justify-between items-center bg-white/50">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                  {editingId ? 'Configurar Integração' : 'Criar Novo Conector'}
                </h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Estabelecer ponte de dados externa</p>
              </div>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-all">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar flex-1 max-h-[70vh]">
              {/* Type Switcher Tabs */}
              <div className="flex p-1.5 bg-slate-100/80 rounded-2xl w-fit mx-auto mb-4">
                 <button 
                    onClick={() => setType('HTTP')}
                    className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                       type === 'HTTP' ? 'bg-white shadow-premium text-indigo-600' : 'text-slate-400 hover:text-slate-600'
                    }`}
                 >
                    REST API
                 </button>
                 <button 
                    onClick={() => setType('DATABASE')}
                    className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                       type === 'DATABASE' ? 'bg-white shadow-premium text-amber-600' : 'text-slate-400 hover:text-slate-600'
                    }`}
                 >
                    Database
                 </button>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Nome Identificador</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Hubspot Leads"
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 text-slate-700 font-medium transition-all outline-none"
                />
              </div>

              {type === 'HTTP' ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-400">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Método</label>
                      <select
                        value={method}
                        onChange={(e) => setMethod(e.target.value as any)}
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 text-slate-700 font-black transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="GET">GET</option>
                        <option value="POST">POST</option>
                        <option value="PUT">PUT</option>
                        <option value="PATCH">PATCH</option>
                        <option value="DELETE">DELETE</option>
                      </select>
                    </div>
                    <div className="md:col-span-3 space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Endpoint (URL)</label>
                      <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://api.crm.com/v1/resource/{{var}}"
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 text-slate-700 font-medium transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Modelo de Autenticação</label>
                      <select
                        value={authType}
                        onChange={(e) => setAuthType(e.target.value as any)}
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 text-slate-700 font-medium transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="None">Sem Autenticação</option>
                        <option value="Bearer">Bearer Token</option>
                        <option value="ApiKey">API Key Header</option>
                      </select>
                    </div>
                    {(authType === 'Bearer' || authType === 'ApiKey') && (
                      <div className="space-y-2 animate-in zoom-in-95 duration-200">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Segredo / Chave</label>
                        <div className="relative">
                           <Lock size={16} className="absolute left-5 top-5 text-slate-300" />
                           <input
                              type="password"
                              value={authToken}
                              onChange={(e) => setAuthToken(e.target.value)}
                              placeholder="sk_live_..."
                              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-100 text-slate-700 font-medium transition-all outline-none"
                           />
                        </div>
                      </div>
                    )}
                  </div>

                  {['POST', 'PUT', 'PATCH'].includes(method) && (
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Webhook Payload (JSON Template)</label>
                      <div className="rounded-2xl border border-slate-100 overflow-hidden">
                        <textarea
                          value={bodyTemplate}
                          onChange={(e) => setBodyTemplate(e.target.value)}
                          placeholder={'{\n  "contact": "{{phone}}",\n  "status": "active"\n}'}
                          rows={6}
                          className="w-full p-6 font-mono text-[13px] bg-slate-900 text-indigo-100 focus:ring-0 outline-none resize-none"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 italic">Use {"{{variavel}}"} para injetar dados dinâmicos do fluxo.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-400">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Motor do Banco (Driver)</label>
                      <select
                        value={dbDriver}
                        onChange={(e) => setDbDriver(e.target.value as any)}
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-amber-100 text-slate-700 font-bold transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="postgres">PostgreSQL 14+</option>
                        <option value="mysql">MySQL / MariaDB</option>
                        <option value="mssql">SQL Server (Cloud/Local)</option>
                        <option value="mongodb">MongoDB (NoSQL Cluster)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Nome do Esquema/Database</label>
                      <input
                        type="text"
                        value={dbName}
                        onChange={(e) => setDbName(e.target.value)}
                        placeholder="Ex: production_v2"
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-amber-100 text-slate-700 font-medium transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Servidor (Host IP/Domain)</label>
                      <div className="relative">
                         <Server size={16} className="absolute left-5 top-5 text-slate-300" />
                         <input
                           type="text"
                           value={dbHost}
                           onChange={(e) => setDbHost(e.target.value)}
                           placeholder="db.your-server.com"
                           className="w-full pl-12 pr-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-amber-100 text-slate-700 font-medium transition-all outline-none"
                         />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Porta TCP</label>
                      <input
                        type="number"
                        value={dbPort}
                        onChange={(e) => setDbPort(parseInt(e.target.value))}
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-amber-100 text-slate-700 font-black transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Username (Acesso)</label>
                      <div className="relative">
                        <User size={16} className="absolute left-5 top-5 text-slate-300" />
                        <input
                          type="text"
                          value={dbUser}
                          onChange={(e) => setDbUser(e.target.value)}
                          placeholder="admin_reader"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-amber-100 text-slate-700 font-medium transition-all outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Senha (Password)</label>
                      <div className="relative">
                        <Lock size={16} className="absolute left-5 top-5 text-slate-300" />
                        <input
                          type="password"
                          value={dbPass}
                          onChange={(e) => setDbPass(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-amber-100 text-slate-700 font-medium transition-all outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-50/30 border border-amber-100/50">
                     <button 
                        onClick={() => setDbSsl(!dbSsl)}
                        className={`w-12 h-6 rounded-full transition-all relative ${dbSsl ? 'bg-amber-500' : 'bg-slate-300'}`}
                     >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${dbSsl ? 'left-7' : 'left-1'}`} />
                     </button>
                     <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">Ativar Conexão Segura (SSL/TLS)</span>
                  </div>
                </div>
              )}
            </div>

            <div className="px-8 py-6 border-t border-slate-100/60 flex justify-end gap-4 bg-white/50">
              <button
                onClick={closeModal}
                className="px-6 py-3 rounded-xl font-bold text-sm text-slate-400 hover:bg-slate-100 transition-all"
              >
                Descartar
              </button>
              <button
                onClick={handleSave}
                disabled={createMutation.isPending || updateMutation.isPending || !name}
                className={`px-10 py-3 rounded-2xl font-black text-[12px] uppercase tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 text-white ${
                   type === 'DATABASE' ? 'bg-gradient-to-r from-amber-600 to-orange-500 shadow-amber-100' : 'premium-gradient shadow-indigo-100'
                }`}
              >
                {editingId ? (updateMutation.isPending ? 'Sincronizando...' : 'Atualizar Conector') : (createMutation.isPending ? 'Salvando...' : 'Salvar Integração')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
