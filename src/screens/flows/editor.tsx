import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  type DragEvent,
} from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  addEdge,
  Background,
  Controls,
  MiniMap,
  type Connection,
  type Edge,
  type Node,
  Handle,
  Position,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import {
  MessageSquare,
  List,
  Play,
  MousePointer2,
  Save,
  ArrowLeft,
  Keyboard,
  GitBranch,
  Zap,
  ClipboardList,
  XCircle,
  ArrowRightLeft,
  Send,
  Plug,
  Database,
  RotateCcw,
  PersonStanding,
  FormInput,
  Subscript,
  BarChart3,
  Split,
  Globe,
  Trash2,
  Loader2,
  Layers,
  Headphones,
  Calculator,
  Bot,
  Settings2,
  Clock,
} from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getFlowsService,
  getFlowByIdService,
  createFlowService,
  updateFlowService,
  publishFlowService,
  getFlowStatsService,
  testHTTPRequestService,
  testDBQueryService,
  getQueuesService,
} from '../../services/flows/flows.service';
import { getChannelsService } from '../../services/channels/channels.service';
import { getIntegrationsService } from '../../services/integrations/integrations.service';
import type { TCreateFlowPayload } from '../../types/flows/flow';
import { FlowSimulator } from './components/FlowSimulator';

// --- CUSTOM NODE COMPONENT ---
const CustomNode = ({ data, isConnectable, selected }: any) => {
  const isStart = data.nodeType === 'START';
  return (
    <div
      className={`px-5 py-4 premium-shadow rounded-2xl bg-white dark:bg-slate-800 border-2 transition-all duration-200 ${selected ? 'border-indigo-500 scale-[1.02]' : 'border-slate-100 dark:border-slate-700/50'} min-w-[220px] relative`}
    >
      {data.count > 0 && (
        <div className="absolute -top-3 -right-3 bg-indigo-600 text-white text-[10px] font-bold rounded-full w-7 h-7 flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-lg z-10">
          {data.count}
        </div>
      )}
      {!isStart && (
        <Handle
          type="target"
          position={Position.Top}
          isConnectable={isConnectable}
          className="w-3 h-3 bg-blue-500"
        />
      )}

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-700/50 pb-3">
          <div className="p-1.5 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            {data.nodeType === 'START' && (
              <Play size={14} className="text-emerald-500" />
            )}
            {data.nodeType === 'MESSAGE' && (
              <MessageSquare size={14} className="text-indigo-500" />
            )}
            {data.nodeType === 'MENU' && (
              <List size={14} className="text-purple-500" />
            )}
            {data.nodeType === 'INPUT' && (
              <Keyboard size={14} className="text-amber-500" />
            )}
            {data.nodeType === 'CONDITION' && (
              <GitBranch size={14} className="text-indigo-500" />
            )}
            {data.nodeType === 'VALIDATION' && (
              <Subscript size={14} className="text-blue-500" />
            )}
            {data.nodeType === 'LOGIC' && (
              <Calculator size={14} className="text-purple-600" />
            )}
            {data.nodeType === 'ACTION' && (
              <Zap size={14} className="text-amber-500" />
            )}
            {data.nodeType === 'SURVEY' && (
              <ClipboardList size={14} className="text-teal-500" />
            )}
            {data.nodeType === 'DROP' && (
              <XCircle size={14} className="text-rose-500" />
            )}
            {data.nodeType === 'HUMAN_HANDOFF' && (
              <PersonStanding size={14} className="text-slate-500" />
            )}
            {data.nodeType === 'HANDOFF' && (
              <Headphones size={14} className="text-teal-600" />
            )}
            {data.nodeType === 'REDIRECT' && (
              <Layers size={14} className="text-indigo-500" />
            )}
            {data.nodeType === 'BACK' && (
              <RotateCcw size={14} className="text-amber-500" />
            )}
            {data.nodeType === 'CHANNEL_REDIRECT' && (
              <ArrowRightLeft size={14} className="text-pink-500" />
            )}
            {data.nodeType === 'CHANNEL_NOTIFY' && (
              <Send size={14} className="text-emerald-500" />
            )}
            {data.nodeType === 'INTEGRATION' && (
              <Plug size={14} className="text-cyan-500" />
            )}
            {data.nodeType === 'REPORT_EVENT' && (
              <BarChart3 size={14} className="text-rose-500" />
            )}
            {data.nodeType === 'DB_QUERY' && (
              <Database size={14} className="text-amber-600" />
            )}
            {data.nodeType === 'AB_TEST' && (
              <Split size={14} className="text-orange-600" />
            )}
            {data.nodeType === 'AI_OPENROUTER' && (
              <img src="/openrouter.svg" className="w-3.5 h-3.5" alt="OpenRouter" />
            )}
            {data.nodeType === 'AI_OPENAI' && (
              <img src="/openai.svg" className="w-3.5 h-3.5" alt="OpenAI" />
            )}
            {data.nodeType === 'AI_GEMINI' && (
              <img src="/gemini-color.svg" className="w-3.5 h-3.5" alt="Gemini" />
            )}
            {data.nodeType === 'AI_DEEPSEEK' && (
              <img src="/deepseek-color.svg" className="w-3.5 h-3.5" alt="DeepSeek" />
            )}
            {data.nodeType === 'WAITING' && (
              <Clock size={14} className="text-orange-500" />
            )}
          </div>
          <strong className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            {data.name || data.nodeType}
          </strong>
        </div>
        <div className="text-sm text-gray-600 dark:text-slate-400 font-medium whitespace-pre-wrap break-words">
          {data.label ||
            data.text ||
            data.prompt ||
            data.variableName ||
            data.type ||
            data.integrationId ||
            data.channelId ||
            data.flowId ||
            data.eventName ||
            (data.nodeType === 'WAITING' ? `Aguardar ${data.duration || 10}s` : null) ||
            'No content'}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isConnectable}
        className="w-3 h-3 bg-blue-500"
      />
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

// --- DAGRE LAYOUT UTILITY ---
const getLayoutedElements = (
  nodes: Node[],
  edges: Edge[],
  direction = 'TB',
) => {
  if (nodes.length === 0) return { nodes, edges };

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) =>
    dagreGraph.setNode(node.id, { width: 250, height: 100 }),
  );
  edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));

  dagre.layout(dagreGraph);

  return {
    nodes: nodes.map((node) => {
      // Don't override existing positions if they are set (unless they are 0,0)
      if (node.position.x !== 0 || node.position.y !== 0) {
        return node;
      }
      const nodeWithPosition = dagreGraph.node(node.id);
      return {
        ...node,
        position: { x: nodeWithPosition.x - 125, y: nodeWithPosition.y - 50 },
      };
    }),
    edges,
  };
};

// --- SIDEBAR COMPONENT ---
const Sidebar = () => {
  const onDragStart = (event: DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-72 glass-effect border-r border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-8 z-10 overflow-y-auto">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Biblioteca de Nós
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Arraste elementos para construir seu fluxo
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Ações Principais</h3>
          <div className="flex flex-col gap-3">
            {[
              { type: 'MESSAGE', icon: <MessageSquare size={20} className="text-indigo-500" />, label: 'Enviar Mensagem' },
              { type: 'INPUT', icon: <FormInput size={20} className="text-amber-500" />, label: 'Entrada (Input)' },
              { type: 'MENU', icon: <List size={20} className="text-purple-500" />, label: 'Menu de Opções' },
              { type: 'SURVEY', icon: <ClipboardList size={20} className="text-teal-500" />, label: 'Pesquisa (NPS)' },
              { type: 'DB_QUERY', icon: <Database size={20} className="text-amber-600" />, label: 'Consulta Banco (DB)' },
              { type: 'INTEGRATION', icon: <Plug size={20} className="text-cyan-500" />, label: 'Integração API' },
              { type: 'HTTP_REQUEST', icon: <Globe size={20} className="text-emerald-500" />, label: 'Requisição HTTP' },
              { type: 'WAITING', icon: <Clock size={20} className="text-orange-500" />, label: 'Aguardar (Timer)' },
            ].map((item) => (
              <div
                key={item.type}
                className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl cursor-grab hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-200 group"
                onDragStart={(e) => onDragStart(e, item.type)}
                draggable
              >
                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 transition-colors">
                  {item.icon}
                </div>
                <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">🤖 Inteligência Artificial</h3>
          <div className="flex flex-col gap-3">
            {[
              { type: 'AI_OPENROUTER', icon: <img src="/openrouter.svg" className="w-5 h-5" alt="OpenRouter" />, label: 'OpenRouter' },
              { type: 'AI_OPENAI', icon: <img src="/openai.svg" className="w-5 h-5 bg-black rounded p-0.5" alt="OpenAI" />, label: 'OpenAI' },
              { type: 'AI_GEMINI', icon: <img src="/gemini-color.svg" className="w-5 h-5" alt="Gemini" />, label: 'Google Gemini' },
              { type: 'AI_DEEPSEEK', icon: <img src="/deepseek-color.svg" className="w-5 h-5" alt="DeepSeek" />, label: 'DeepSeek' },
            ].map((item) => (
              <div
                key={item.type}
                className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl cursor-grab hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-200 group"
                onDragStart={(e) => onDragStart(e, item.type)}
                draggable
              >
                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 transition-colors">
                  {item.icon}
                </div>
                <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Lógica e Controle</h3>
          <div className="flex flex-col gap-3">
            {[
              { type: 'CONDITION', icon: <GitBranch size={20} className="text-indigo-500" />, label: 'Condição Dinâmica' },
              { type: 'LOGIC', icon: <Calculator size={20} className="text-purple-600" />, label: 'Matemática/Script' },
              { type: 'AB_TEST', icon: <Split size={20} className="text-orange-600" />, label: 'Teste A/B' },
              { type: 'VALIDATION', icon: <Subscript size={20} className="text-blue-500" />, label: 'Validação' },
              { type: 'REDIRECT', icon: <Layers size={20} className="text-indigo-500" />, label: 'Chamar Sub-fluxo' },
              { type: 'HANDOFF', icon: <Headphones size={20} className="text-teal-600" />, label: 'Transbordo (Fila)' },
              { type: 'HUMAN_HANDOFF', icon: <PersonStanding size={20} className="text-slate-500" />, label: 'Mandar p/ Humano' },
              { type: 'REPORT_EVENT', icon: <BarChart3 size={20} className="text-rose-500" />, label: 'Gatilho de Relatório' },
              { type: 'DROP', icon: <XCircle size={20} className="text-rose-500" />, label: 'Encerrar Conversa' },
            ].map((item) => (
              <div
                key={item.type}
                className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl cursor-grab hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-200 group"
                onDragStart={(e) => onDragStart(e, item.type)}
                draggable
              >
                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 transition-colors">
                  {item.icon}
                </div>
                <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};

const AI_MODELS_LIST: Record<string, { value: string; label: string }[]> = {
  AI_OPENROUTER: [
    { value: 'openai/gpt-4o', label: 'GPT-4o (OpenAI)' },
    { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
    { value: 'meta-llama/llama-3-70b-instruct', label: 'Llama 3 (70B)' },
    { value: 'google/gemini-pro-1.5', label: 'Gemini 1.5 Pro' },
    { value: 'deepseek/deepseek-chat', label: 'DeepSeek Chat' },
  ],
  AI_OPENAI: [
    { value: 'gpt-4o', label: 'GPT-4o' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
  ],
  AI_GEMINI: [
    { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
    { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
    { value: 'gemini-pro', label: 'Gemini Pro' },
  ],
  AI_DEEPSEEK: [
    { value: 'deepseek-chat', label: 'DeepSeek Chat' },
    { value: 'deepseek-coder', label: 'DeepSeek Coder' },
  ],
};

const PropertiesPanel = ({
  selectedElement,
  updateElement,
  deleteElement,
  organizationId,
  testRequestLoading,
  setTestRequestLoading,
  testRequestResult,
  setTestRequestResult,
  testDBQueryLoading,
  setTestDBQueryLoading,
  testDBQueryResult,
  setTestDBQueryResult,
}: {
  selectedElement: any;
  updateElement: (id: string, data: any, isNode: boolean) => void;
  deleteElement: (id: string, isNode: boolean) => void;
  organizationId: string;
  testRequestLoading: boolean;
  setTestRequestLoading: (v: boolean) => void;
  testRequestResult: any;
  setTestRequestResult: (v: any) => void;
  testDBQueryLoading: boolean;
  setTestDBQueryLoading: (v: boolean) => void;
  testDBQueryResult: any;
  setTestDBQueryResult: (v: any) => void;
}) => {
  const { data: availableChannels = [] } = useQuery({
    queryKey: ['channels', organizationId],
    queryFn: () => getChannelsService(organizationId),
    enabled: !!organizationId,
  });

  const { data: availableFlows } = useQuery({
    queryKey: ['flows', organizationId],
    queryFn: () => getFlowsService(organizationId),
    enabled: !!organizationId,
  });

  const { data: availableIntegrations } = useQuery({
    queryKey: ['integrations', organizationId],
    queryFn: () => getIntegrationsService(organizationId),
    enabled: !!organizationId,
  });

  const { data: availableQueues } = useQuery({
    queryKey: ['queues', organizationId],
    queryFn: () => getQueuesService(organizationId),
    enabled: !!organizationId,
  });

  const [mockVars, setMockVars] = useState('{\n  "email": "teste@exemplo.com"\n}');

  if (!selectedElement) {
    return (
      <aside className="w-96 glass-effect border-l border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 z-10">
        <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-6 shadow-inner animate-pulse">
          <MousePointer2 size={32} className="opacity-30" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Editor de Propriedades</h3>
        <p className="text-sm text-center max-w-[200px] leading-relaxed">
          Selecione um elemento no canvas para ajustar suas funcionalidades e visual.
        </p>
      </aside>
    );
  }

  const isNode = !selectedElement.source;
  const data = isNode ? selectedElement.data : selectedElement;

  const handleChange = (field: string, value: any) => {
    updateElement(selectedElement.id, { ...data, [field]: value }, isNode);
  };

  const handleTestDBQuery = async () => {
    if (!data.integrationId || !data.query) return;

    setTestDBQueryLoading(true);
    setTestDBQueryResult(null);

    try {
      let variables = {};
      try {
        variables = JSON.parse(mockVars);
      } catch (e) {
        // Fallback to empty if invalid JSON
      }

      const result = await testDBQueryService({
        integrationId: data.integrationId,
        query: data.query,
        variables,
      });
      setTestDBQueryResult(result);
    } catch (err: any) {
      setTestDBQueryResult({ error: true, message: err.message });
    } finally {
      setTestDBQueryLoading(false);
    }
  };

  return (
    <aside className="w-96 glass-effect border-l border-slate-200 dark:border-slate-800 p-8 flex flex-col gap-8 z-10 overflow-y-auto">
      <div className="flex flex-col gap-1 border-b border-slate-100 dark:border-slate-800 pb-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-3">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl text-indigo-600 dark:text-indigo-400 shadow-sm">
            {isNode ? <Settings2 size={20} /> : <ArrowRightLeft size={20} />}
          </div>
          {isNode ? 'Configurações' : 'Conexão'}
        </h2>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1 pl-1">
          ID: {selectedElement.id}
        </span>
      </div>

      <div className="flex flex-col gap-6">
        {/* General Identity Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">
              Nome do Elemento (Label)
            </label>
            <input
              type="text"
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
              value={data.name || ''}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Ex: Saudação Inicial"
            />
          </div>
        </div>

        {isNode && data.nodeType === 'MESSAGE' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                <MessageSquare size={18} />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Conteúdo da Mensagem</span>
            </div>
            <textarea
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-sm min-h-[160px] focus:ring-2 focus:ring-indigo-500/10 outline-none leading-relaxed"
              value={data.text || ''}
              onChange={(e) => handleChange('text', e.target.value)}
              placeholder="Digite a mensagem que o bot irá enviar..."
            />
            <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 inline-flex items-center gap-2">
              <Zap size={14} className="text-amber-500" />
              <span className="text-[10px] text-slate-500 font-medium tracking-tight">Use {"{{variavel}}"} para injetar dados dinâmicos</span>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'MENU' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-600 dark:text-purple-400">
                  <List size={18} />
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Configuração do Menu</span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">Pergunta Inicial</label>
                <textarea
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-sm min-h-[100px] focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  value={data.prompt || ''}
                  onChange={(e) => handleChange('prompt', e.target.value)}
                  placeholder="Ex: Como posso ajudar hoje?"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">Opções (Labels p/ botões)</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-medium outline-none"
                  value={(data.options || []).join(', ')}
                  onChange={(e) =>
                    handleChange(
                      'options',
                      e.target.value.split(',').map((s) => s.trim()),
                    )
                  }
                  placeholder="Vendas, Suporte, Financeiro"
                />
                <p className="text-[10px] text-slate-400 pl-1">Separe cada opção por uma vírgula.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <label className="text-xs font-bold text-rose-500 uppercase tracking-wider pl-1 font-bold">Tratamento de Erros</label>
              <textarea
                className="w-full bg-rose-50/20 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-800 rounded-xl p-3 text-sm outline-none"
                value={data.invalidMessage || ''}
                onChange={(e) => handleChange('invalidMessage', e.target.value)}
                placeholder="Opção inválida. Escolha uma das opções acima."
              />
              <span className="text-[10px] text-slate-400 italic">Exibida se a entrada não coincidir com as opções.</span>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'INPUT' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                  <FormInput size={18} />
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Entrada de Dados</span>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">Pergunta ao Usuário</label>
                <textarea
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-sm min-h-[100px] focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  value={data.prompt || ''}
                  onChange={(e) => handleChange('prompt', e.target.value)}
                  placeholder="Ex: Qual o seu telefone de contato?"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Variável de Armazenamento</label>
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono outline-none"
                value={data.variableName || ''}
                onChange={(e) => handleChange('variableName', e.target.value)}
                placeholder="ex: telefone_cliente"
              />
              <p className="text-[10px] text-slate-400 pl-1 italic">O valor digitado será salvo nesta variável para uso futuro.</p>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'REDIRECT' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                  <Layers size={22} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight">Chamar Sub-fluxo</span>
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Modularização de Fluxo</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed pl-1">
                O fluxo principal será <span className="text-indigo-600 dark:text-indigo-400 font-bold">congelado</span> e o bot saltará para o novo contexto, mantendo as variáveis intactas.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1 font-bold">Fluxo de Destino</label>
              <select
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                value={data.flowId || ''}
                onChange={(e) => handleChange('flowId', e.target.value)}
              >
                <option value="" disabled>Selecione um sub-fluxo...</option>
                {availableFlows?.map((flow: any) => (
                  <option key={flow._id} value={flow._id}>
                    {flow.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'BACK' && (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white dark:bg-amber-900/30 rounded-xl text-amber-600 dark:text-amber-400 shadow-sm border border-amber-100/50">
                  <RotateCcw size={20} />
                </div>
                <span className="text-sm font-bold text-amber-900 dark:text-amber-100 tracking-tight uppercase">Retornar do Sub-fluxo</span>
              </div>
              <p className="text-[11px] text-amber-800/70 dark:text-amber-400/70 leading-relaxed italic">
                Restabelece o contexto do fluxo original e continua a execução do ponto exato onde parou.
              </p>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'WAITING' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-orange-50/50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white dark:bg-orange-900/30 rounded-xl text-orange-600 dark:text-orange-400 shadow-sm border border-orange-100/50">
                  <Clock size={22} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-orange-900 dark:text-orange-100 tracking-tight uppercase">Aguardar Tempo</span>
                  <span className="text-[10px] text-orange-500 font-medium">Pausa na execução</span>
                </div>
              </div>
              <p className="text-[11px] text-orange-800/70 dark:text-orange-400/70 leading-relaxed pl-1">
                O fluxo será interrompido e retomado automaticamente após o tempo definido.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1 font-bold">Tempo de Espera (Segundos)</label>
              <input
                type="number"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-bold outline-none"
                value={data.duration || 10}
                onChange={(e) => handleChange('duration', parseInt(e.target.value))}
                placeholder="Ex: 30"
              />
              <span className="text-[10px] text-slate-400 italic">Mínimo sugerido: 1s.</span>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'DROP' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-rose-50/50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400 shadow-sm border border-rose-100/50">
                  <XCircle size={22} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-rose-900 dark:text-rose-100 tracking-tight uppercase">Encerrar Conversa</span>
                  <span className="text-[10px] text-rose-500 font-medium">Finalização definitiva</span>
                </div>
              </div>
              <p className="text-[11px] text-rose-800/70 dark:text-rose-400/70 leading-relaxed pl-1">
                Este comando encerra a sessão ativa. Todos os estados temporários serão limpos.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1 font-bold">Mensagem de Despedida (URL)</label>
              <textarea
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-sm min-h-[100px] focus:ring-2 focus:ring-rose-500/10 outline-none"
                value={data.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Ex: Seu atendimento foi finalizado com sucesso. Até logo!"
              />
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'CHANNEL_NOTIFY' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                  <Send size={20} />
                </div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tighter">Notificação Externa</span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">Canal de Disparo</label>
                <select
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  value={data.channelId || ''}
                  onChange={(e) => handleChange('channelId', e.target.value)}
                >
                  <option value="" disabled>Selecione um canal...</option>
                  {availableChannels.map((channel: any) => (
                    <option key={channel._id} value={channel._id}>
                      {channel.name} ({channel.provider})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">Variável do Destinatário</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono outline-none"
                  value={data.phoneVariable || ''}
                  onChange={(e) => handleChange('phoneVariable', e.target.value)}
                  placeholder="ex: telefone"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1 font-bold">Corpo da Notificação</label>
              <textarea
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-sm min-h-[100px] focus:ring-2 focus:ring-indigo-500/10 outline-none"
                value={data.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Você recebeu um novo alerta!"
              />
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'CHANNEL_REDIRECT' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                Canal de Destino
              </label>
              <select
                className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={data.channelId || ''}
                onChange={(e) => handleChange('channelId', e.target.value)}
              >
                <option value="" disabled>Selecione um canal...</option>
                {availableChannels?.map((channel: any) => (
                  <option key={channel._id} value={channel._id}>
                    {channel.name} ({channel.provider})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                Fluxo de Destino
              </label>
              <select
                className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={data.flowId || ''}
                onChange={(e) => handleChange('flowId', e.target.value)}
              >
                <option value="" disabled>Selecione um fluxo...</option>
                {availableFlows?.map((flow: any) => (
                  <option key={flow._id} value={flow._id}>
                    {flow.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                Mensagem Opcional (Enviada no canal antigo)
              </label>
              <textarea
                className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-md p-2 text-sm min-h-[60px] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={data.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Estou lhe transferindo para o nosso WhatsApp principal..."
              />
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'INTEGRATION' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                Selecionar Integração
              </label>
              <select
                className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={data.integrationId || ''}
                onChange={(e) => handleChange('integrationId', e.target.value)}
              >
                <option value="" disabled>Selecione...</option>
                {availableIntegrations?.filter((i: any) => i.type !== 'DATABASE').map((integration: any) => (
                  <option key={integration._id} value={integration._id}>
                    {integration.name} ({integration.method})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                Salvar Resposta na Variável (Opcional)
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={data.responseVariable || ''}
                onChange={(e) => handleChange('responseVariable', e.target.value)}
                placeholder="ex: resultado_api"
              />
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'DB_QUERY' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl text-amber-600 dark:text-amber-400">
                  <Database size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Consulta Database</span>
                  <span className="text-[10px] text-amber-500 font-bold tracking-widest uppercase">Direct Storage Access</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">Conexão Alvo</label>
                <select
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-amber-500/10 outline-none"
                  value={data.integrationId || ''}
                  onChange={(e) => handleChange('integrationId', e.target.value)}
                >
                  <option value="" disabled>Selecione uma base...</option>
                  {availableIntegrations?.filter((i: any) => i.type === 'DATABASE').map((integration: any) => (
                    <option key={integration._id} value={integration._id}>
                      {integration.name} ({integration.dbConfig?.driver})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between pl-1">
                  <label className="text-xs font-semibold text-slate-500">Query SQL / NoSQL</label>
                  <span className="text-[10px] text-slate-400 font-mono">{"{{var}} allowed"}</span>
                </div>
                <textarea
                  className="w-full bg-slate-950 text-emerald-400 font-mono text-xs rounded-xl p-4 min-h-[140px] focus:ring-2 focus:ring-amber-500/20 outline-none shadow-inner"
                  value={data.query || ''}
                  onChange={(e) => handleChange('query', e.target.value)}
                  placeholder="SELECT * FROM table WHERE id = '{{userId}}'"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">Salvar resultado em</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono outline-none"
                  value={data.variableName || ''}
                  onChange={(e) => handleChange('variableName', e.target.value)}
                  placeholder="ex: db_result"
                />
              </div>
            </div>

            {/* Test Console for DB */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Injetar Mocks (JSON)</h4>
              </div>
              <textarea
                className="w-full bg-transparent text-slate-300 font-mono text-[11px] min-h-[60px] outline-none"
                value={mockVars}
                onChange={(e) => setMockVars(e.target.value)}
                placeholder='{"id": 123}'
              />
              <button
                onClick={handleTestDBQuery}
                disabled={testDBQueryLoading || !data.integrationId || !data.query}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-30 text-white text-xs font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {testDBQueryLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={12} fill="currentColor" />}
                Executar Teste local
              </button>

              {testDBQueryResult && (
                <div className={`p-4 rounded-xl text-[10px] font-mono overflow-auto max-h-[180px] bg-black/40 border ${testDBQueryResult.error ? 'border-rose-900/50 text-rose-400' : 'border-emerald-900/50 text-emerald-400'
                  }`}>
                  <pre>{JSON.stringify(testDBQueryResult.data || testDBQueryResult.message, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'HTTP_REQUEST' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <Globe size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight">External API Call</span>
                  <span className="text-[10px] text-emerald-500 font-bold tracking-widest uppercase">HTTP Webhook Node</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Method</label>
                  <select
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold focus:ring-2 focus:ring-emerald-500/10 outline-none"
                    value={data.method || 'GET'}
                    onChange={(e) => handleChange('method', e.target.value)}
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Endpoint URL</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500/10 outline-none"
                    value={data.url || ''}
                    onChange={(e) => handleChange('url', e.target.value)}
                    placeholder="https://api.example.com"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between pl-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">Headers</label>
                  <button
                    onClick={() => {
                      const currentHeaders = data.headers || [];
                      handleChange('headers', [...currentHeaders, { key: '', value: '' }]);
                    }}
                    className="text-[9px] bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 text-slate-600 dark:text-slate-400 px-3 py-1 rounded-full font-bold uppercase transition-colors"
                  >
                    + Add Header
                  </button>
                </div>
                <div className="space-y-2">
                  {(data.headers || []).map((header: any, index: number) => (
                    <div key={index} className="flex gap-2 group">
                      <input
                        type="text" placeholder="Key"
                        className="flex-1 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-700 rounded-xl p-2 text-[11px] outline-none"
                        value={header.key}
                        onChange={(e) => {
                          const newHeaders = [...data.headers];
                          newHeaders[index].key = e.target.value;
                          handleChange('headers', newHeaders);
                        }}
                      />
                      <input
                        type="text" placeholder="Value"
                        className="flex-1 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-700 rounded-xl p-2 text-[11px] outline-none"
                        value={header.value}
                        onChange={(e) => {
                          const newHeaders = [...data.headers];
                          newHeaders[index].value = e.target.value;
                          handleChange('headers', newHeaders);
                        }}
                      />
                      <button
                        onClick={() => {
                          const newHeaders = data.headers.filter((_: any, i: number) => i !== index);
                          handleChange('headers', newHeaders);
                        }}
                        className="p-2 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 pl-1">Save response to</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono outline-none"
                  value={data.responseVariable || 'api_response'}
                  onChange={(e) => handleChange('responseVariable', e.target.value)}
                />
              </div>
            </div>

            {/* HTTP Test Console */}
            <div className="bg-slate-900 dark:bg-black border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-4">
              <button
                onClick={async () => {
                  setTestRequestLoading(true);
                  setTestRequestResult(null);
                  try {
                    const res = await testHTTPRequestService({
                      method: data.method,
                      url: data.url,
                      headers: data.headers,
                      body: data.body,
                    });
                    setTestRequestResult(res);
                  } catch (err: any) {
                    setTestRequestResult({
                      status: 500,
                      data: err.message || 'Error connecting to API',
                      error: true
                    });
                  } finally {
                    setTestRequestLoading(false);
                  }
                }}
                disabled={testRequestLoading || !data.url}
                className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold py-3 rounded-2xl transition-all shadow-lg"
              >
                {testRequestLoading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
                Testar Endpoint
              </button>

              {testRequestResult && (
                <div className="space-y-3 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">HTTP Interface</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${testRequestResult.status < 300 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                      }`}>
                      STATUS {testRequestResult.status}
                    </span>
                  </div>
                  <div className="bg-black/50 border border-white/5 rounded-xl p-4 max-h-[160px] overflow-auto scrollbar-hide">
                    <pre className="text-[10px] text-emerald-400/90 font-mono whitespace-pre-wrap leading-relaxed">
                      {JSON.stringify(testRequestResult.data || testRequestResult, null, 2)}
                    </pre>
                  </div>
                  <button
                    onClick={() => setTestRequestResult(null)}
                    className="w-full text-[9px] text-slate-600 font-bold uppercase hover:text-slate-400 transition-colors py-1"
                  >
                    Clear Preview
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {isNode && (data.nodeType === 'ACTION' || data.nodeType === 'SURVEY' || data.nodeType === 'CONDITION') && (
          <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">
                  {data.nodeType === 'CONDITION' ? <GitBranch size={18} /> :
                    data.nodeType === 'ACTION' ? <Zap size={18} /> : <ClipboardList size={18} />}
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">
                  {data.nodeType === 'CONDITION' ? 'Roteamento Lógico' :
                    data.nodeType === 'ACTION' ? 'Execução de Ação' : 'Pesquisa de Opinião'}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 pl-1">
                  {data.nodeType === 'CONDITION' ? 'Regras de Condição' : 'Parâmetros'}
                </label>
                {(data.nodeType === 'ACTION' || data.nodeType === 'SURVEY') && (
                  <textarea
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                    value={data.prompt || data.url || ''}
                    onChange={(e) => handleChange(data.nodeType === 'ACTION' ? 'url' : 'prompt', e.target.value)}
                    placeholder={data.nodeType === 'ACTION' ? 'https://webhook.site/...' : 'Qual sua nota de 0 a 10?'}
                  />
                )}
                {data.nodeType === 'CONDITION' && (
                  <p className="text-[11px] text-slate-500 leading-relaxed italic pl-1">
                    Este nó avalia as variáveis do fluxo. O roteamento ocorre através das conexões de saída com rótulos correspondentes aos valores.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'VALIDATION' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                  <ClipboardList size={20} />
                </div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tighter">Validação de Dados</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Variável</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono outline-none"
                    value={data.variableName || ''}
                    onChange={(e) => handleChange('variableName', e.target.value)}
                    placeholder="ex: cpf"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Salvar em</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono outline-none"
                    value={data.resultVariable || ''}
                    onChange={(e) => handleChange('resultVariable', e.target.value)}
                    placeholder="ex: isValid"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 pl-1 font-mono">Regex Pattern</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  value={(data.validatorConfig && data.validatorConfig.pattern) || data.validationValue || ''}
                  onChange={(e) => {
                    const cfg = { ...(data.validatorConfig || {}), pattern: e.target.value };
                    handleChange('validatorConfig', cfg);
                  }}
                  placeholder="Ex: ^\d{11}$"
                />
              </div>
            </div>

            <div className="bg-emerald-50/30 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/30 rounded-2xl p-4 flex flex-col gap-2">
              <label className="text-[10px] uppercase font-black text-emerald-600 dark:text-emerald-400 pl-1">Sucesso</label>
              <textarea
                className="bg-transparent text-[11px] text-emerald-800 dark:text-emerald-200 outline-none resize-none"
                value={data.successMessage || ''}
                onChange={(e) => handleChange('successMessage', e.target.value)}
                placeholder="Mensagem de sucesso..."
              />
            </div>

            <div className="bg-rose-50/30 dark:bg-rose-900/10 border border-rose-100/50 dark:border-rose-800/30 rounded-2xl p-4 flex flex-col gap-2">
              <label className="text-[10px] uppercase font-black text-rose-600 dark:text-rose-400 pl-1">Falha</label>
              <textarea
                className="bg-transparent text-[11px] text-rose-800 dark:text-rose-200 outline-none resize-none"
                value={data.failMessage || ''}
                onChange={(e) => handleChange('failMessage', e.target.value)}
                placeholder="Mensagem de erro..."
              />
            </div>
          </div>
        )}

        {isNode && data.nodeType?.startsWith('AI_') && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-indigo-900 dark:bg-black border border-indigo-800 rounded-3xl p-6 shadow-2xl flex flex-col gap-5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform pointer-events-none">
                <Bot size={80} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-indigo-500 rounded-xl text-white shadow-lg">
                    <Bot size={22} />
                  </div>
                  <span className="text-sm font-black text-white uppercase tracking-widest">Cognitive Engine</span>
                </div>
                <p className="text-[11px] text-indigo-100/70 leading-relaxed italic pr-8">
                  {data.nodeType === 'AI_OPENROUTER' && 'Ponte multi-modelo conectando Claude, Llama, GPT e mais via OpenRouter.'}
                  {data.nodeType === 'AI_OPENAI' && 'Integração direta com GPT-4o para raciocínio analítico superior.'}
                  {data.nodeType === 'AI_GEMINI' && 'Motor especializado do Google com janela de contexto massiva.'}
                  {data.nodeType === 'AI_DEEPSEEK' && 'Modelos ágeis e lógicos para raciocínio matemático e codificação.'}
                </p>
              </div>
            </div>

            {/* Model Selection */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-50 dark:border-slate-800 pb-4">
                <Zap size={18} className="text-amber-500" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Escolha do Modelo</span>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Modelo Sugerido</label>
                <select
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  value={(AI_MODELS_LIST[data.nodeType!] || []).some(m => m.value === data.model) ? data.model : 'custom'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== 'custom') handleChange('model', val);
                  }}
                >
                  <option value="" disabled>Selecione um modelo...</option>
                  {(AI_MODELS_LIST[data.nodeType!] || []).map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                  <option value="custom">-- Digitar ID Customizado --</option>
                </select>
              </div>

              {(!(AI_MODELS_LIST[data.nodeType!] || []).some(m => m.value === data.model) || data.model === 'custom') && (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">ID do Modelo (API)</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-xs font-mono focus:ring-2 focus:ring-indigo-500/10 outline-none"
                    value={data.model || ''}
                    onChange={(e) => handleChange('model', e.target.value)}
                    placeholder="ex: gpt-4o-2024-05-13"
                  />
                </div>
              )}
            </div>

            {/* API Key */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-50 dark:border-slate-800 pb-4">
                <Settings2 size={18} className="text-indigo-500" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Autenticação</span>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">API Key ou Variável</label>
                <input
                  type="password"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  value={data.apiKey || ''}
                  onChange={(e) => handleChange('apiKey', e.target.value)}
                  placeholder="Sk-..."
                />
                <p className="text-[10px] text-slate-400 italic leading-relaxed pl-1">
                  Dica: Use {"{{MINHA_KEY}}"} para manter chaves em variáveis de ambiente.
                </p>
              </div>
            </div>

            {/* Parameters */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 mb-0 border-b border-slate-50 dark:border-slate-800 pb-4">
                <Calculator size={18} className="text-purple-500" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Variáveis e Resposta</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Temperatura</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="2"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                    value={data.temperature ?? 0.7}
                    onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Max Tokens</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                    value={data.maxTokens ?? 1000}
                    onChange={(e) => handleChange('maxTokens', parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Salvar Resultado Em</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  value={data.variableName || 'ai_response'}
                  onChange={(e) => handleChange('variableName', e.target.value)}
                  placeholder="ex: resumo_ia"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1 font-bold">Instruções (Prompt)</label>
              <textarea
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-sm min-h-[160px] focus:ring-2 focus:ring-indigo-500/10 outline-none leading-relaxed"
                value={data.prompt || ''}
                onChange={(e) => handleChange('prompt', e.target.value)}
                placeholder="Responda como um especialista em..."
              />
              <p className="text-[10px] text-slate-400 italic leading-relaxed pl-1">
                Use {"{{input}}"} para referenciar a última fala do usuário.
              </p>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'REPORT_EVENT' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-rose-50/50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400 shadow-sm border border-rose-100/50">
                  <BarChart3 size={22} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-rose-900 dark:text-rose-100 tracking-tight uppercase">Gatilho de Relatório</span>
                  <span className="text-[10px] text-rose-500 font-medium">Captura de métricas customizadas</span>
                </div>
              </div>
              <p className="text-[11px] text-rose-800/70 dark:text-rose-400/70 leading-relaxed pl-1">
                Este nó registra um evento no banco de dados para fins de Business Intelligence e Dashboards.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Nome do Evento</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-rose-500/10"
                  value={data.eventName || ''}
                  onChange={(e) => handleChange('eventName', e.target.value)}
                  placeholder="Ex: Lead_Qualificado"
                />
                <p className="text-[10px] text-slate-400 pl-1 italic">Dica: Evite espaços, use "_" nos nomes.</p>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Valor do Evento (Opcional)</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono outline-none focus:ring-2 focus:ring-rose-500/10"
                  value={data.eventValue || ''}
                  onChange={(e) => handleChange('eventValue', e.target.value)}
                  placeholder="Ex: {{valor_lead}}"
                />
                <p className="text-[10px] text-slate-400 pl-1 italic">Pode conter variáveis do fluxo.</p>
              </div>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'LOGIC' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Calculator size={18} className="text-amber-400" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Script Engine</span>
                </div>
                <div className="flex gap-1.5 opacity-40">
                  <div className="w-2 h-2 rounded-full bg-rose-500" /><div className="w-2 h-2 rounded-full bg-amber-500" /><div className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
              </div>
              <textarea
                className="w-full bg-transparent text-emerald-400 font-mono text-xs min-h-[160px] outline-none leading-relaxed scrollbar-hide"
                value={data.expression || ''}
                onChange={(e) => handleChange('expression', e.target.value)}
                spellCheck={false}
                placeholder={'return Number(vars.saldo) * 1.05;'}
              />
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Save Result</label>
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm font-mono outline-none"
                value={data.variableName || ''}
                onChange={(e) => handleChange('variableName', e.target.value)}
                placeholder="ex: new_total"
              />
            </div>
          </div>
        )}

        {isNode && (data.nodeType === 'HANDOFF' || data.nodeType === 'HUMAN_HANDOFF') && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-teal-50 dark:bg-teal-900/10 border border-teal-100 dark:border-teal-800 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white dark:bg-teal-900/30 rounded-xl text-teal-600 dark:text-teal-400 shadow-sm border border-teal-100/50">
                  {data.nodeType === 'HANDOFF' ? <Headphones size={22} /> : <PersonStanding size={22} />}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-teal-900 dark:text-teal-100 tracking-tight uppercase">
                    {data.nodeType === 'HANDOFF' ? 'Transbordo (Fila)' : 'Mandar p/ Humano'}
                  </span>
                  <span className="text-[10px] text-teal-600 font-bold tracking-widest uppercase">Handoff Node</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-teal-700 dark:text-teal-300 pl-1">Fila de Atendimento</label>
                <select
                  className="w-full bg-white dark:bg-slate-800 border border-teal-100 dark:border-teal-700 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/10"
                  value={data.queueId || ''}
                  onChange={(e) => handleChange('queueId', e.target.value)}
                >
                  <option value="" disabled>Selecione uma fila...</option>
                  {(availableQueues || []).map((q: any) => (
                    <option key={q._id} value={q._id}>{q.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-teal-700 dark:text-teal-300 pl-1">Prioridade (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="w-full bg-white dark:bg-slate-800 border border-teal-100 dark:border-teal-700 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/10"
                  value={data.priority || 0}
                  onChange={(e) => handleChange('priority', parseInt(e.target.value))}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Mensagem de Transferência</label>
              <textarea
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-sm min-h-[100px] focus:ring-2 focus:ring-teal-500/10 outline-none"
                value={data.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Ex: Por favor, aguarde um momento enquanto lhe transfiro para um atendente..."
              />
              <p className="text-[10px] text-slate-400 italic pl-1">Opcional. Enviada antes da transferência.</p>
            </div>
          </div>
        )}

        {isNode && data.nodeType === 'AB_TEST' && (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
            <div className="bg-orange-50/50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white dark:bg-orange-900/30 rounded-xl text-orange-600 dark:text-orange-400 shadow-sm border border-orange-100/50">
                  <Split size={20} />
                </div>
                <span className="text-sm font-bold text-orange-900 dark:text-orange-100 tracking-tight uppercase">Traffic Split (A/B)</span>
              </div>
              <p className="text-[11px] text-orange-800/70 dark:text-orange-400/70 leading-relaxed pl-1 italic">
                Divide o tráfego 50/50 de forma aleatória entre as conexões de saída.
              </p>
            </div>
          </div>
        )}

        {!isNode && (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center gap-2 mb-2 border-b border-slate-50 dark:border-slate-800 pb-4">
              <ArrowRightLeft size={18} className="text-slate-400" />
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Variável da Conexão</span>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Valor do Roteador</label>
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500/10 outline-none"
                value={data.label || ''}
                onChange={(e) => updateElement(selectedElement.id, { label: e.target.value }, false)}
                placeholder="Ex: 1, 2, Vendas, Suporte"
              />
              <p className="text-[10px] text-slate-400 pl-1 italic leading-relaxed">
                Este rótulo deve coincidir exatamente com o valor da variável testada no nó anterior.
              </p>
            </div>
          </div>
        )}

        <div className="mt-auto pt-8 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => deleteElement(selectedElement.id, isNode)}
            className="w-full group flex items-center justify-center gap-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border border-rose-100 dark:border-rose-900/30 shadow-sm"
          >
            <Trash2 size={16} className="group-hover:rotate-12 transition-transform" />
            Remover {isNode ? 'Elemento do Fluxo' : 'Conexão Selecionada'}
          </button>
        </div>
      </div>
    </aside>
  );
};

// --- MAIN EDITOR ---
const FlowEditorContent = () => {
  const { flowId } = useParams<{ flowId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isNewFlow = flowId === 'new';

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedElement, setSelectedElement] = useState<any>(null);
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [testRequestLoading, setTestRequestLoading] = useState(false);
  const [testRequestResult, setTestRequestResult] = useState<any>(null);

  const [testDBQueryLoading, setTestDBQueryLoading] = useState(false);
  const [testDBQueryResult, setTestDBQueryResult] = useState<any>(null);

  const [flowName, setFlowName] = useState('Novo Fluxo');
  const [flowDescription, setFlowDescription] = useState('Um novo fluxo personalizado');
  const [organizationId, setOrganizationId] = useState(
    '6530024f2a5f9d7a1e3b912c',
  ); // Fallback or dynamic
  const [isLayouted, setIsLayouted] = useState(false);

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();

  // Fetch Flow Data if not new
  const { data: flowData, isLoading } = useQuery({
    queryKey: ['flow', flowId],
    queryFn: () => getFlowByIdService(flowId as string),
    enabled: !isNewFlow && !!flowId,
  });

  const { data: statsMap } = useQuery({
    queryKey: ['flow-stats', flowId],
    queryFn: () => getFlowStatsService(flowId as string),
    enabled: !isNewFlow && !!flowId,
    refetchInterval: 5000,
  });

  const publishMutation = useMutation({
    mutationFn: () => publishFlowService(flowId as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flow', flowId] });
      alert('Fluxo publicado com sucesso! Agora está disponível para os canais.');
    },
    onError: (err) => {
      console.error(err);
      alert('Erro ao publicar fluxo.');
    },
  });

  const createMutation = useMutation({
    mutationFn: createFlowService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['flows'] });
      alert('Fluxo criado com sucesso!');
      navigate(`/flows/${data._id}`);
    },
    onError: (err) => {
      console.error(err);
      alert('Erro ao criar fluxo.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (variables: {
      id: string;
      data: Partial<TCreateFlowPayload>;
    }) => updateFlowService(variables.id, variables.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flow', flowId] });
      alert('Fluxo atualizado com sucesso!');
    },
    onError: (err) => {
      console.error(err);
      alert('Erro ao atualizar fluxo.');
    },
  });

  // Initialize nodes and edges when data is loaded
  useEffect(() => {
    if (isNewFlow) {
      // Initialize empty or with a start node
      const startNode: Node = {
        id: 'start',
        type: 'custom',
        position: { x: 0, y: 0 },
        data: { nodeType: 'START', label: 'Início' },
      };
      setNodes([startNode]);
      setEdges([]);
      setIsLayouted(true);
      return;
    }

    if (flowData && !isLayouted) {
      setFlowName(flowData.name);
      setFlowDescription(flowData.description);
      setOrganizationId(flowData.organizationId);

      // Prioritize draft nodes if available (Professional Versioning)
      const nodesToUse = flowData.draftNodes && Object.keys(flowData.draftNodes).length > 0
        ? flowData.draftNodes
        : flowData.nodes || {};

      const edgesToUse = flowData.draftEdges && flowData.draftEdges.length > 0
        ? flowData.draftEdges
        : flowData.edges || [];

      const rawNodes = Object.values(nodesToUse).map((n: any) => ({
        id: n.id,
        type: 'custom',
        position: n.position || { x: 0, y: 0 }, // Preserve position from DB
        data: { ...n.data, nodeType: n.type },
      }));

      const rawEdges = edgesToUse
        .filter(
          (e: any) =>
            e &&
            typeof e === 'object' &&
            !Array.isArray(e) &&
            e.source &&
            e.target,
        )
        .map((e: any) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.condition || undefined,
          animated: true,
          style: { stroke: '#94a3b8', strokeWidth: 2 },
          labelStyle: { fill: '#475569', fontWeight: 600, fontSize: 12 },
          labelBgStyle: { fill: '#f8fafc', fillOpacity: 0.8 },
        }));

      const layouted = getLayoutedElements(rawNodes, rawEdges);
      setNodes(layouted.nodes);
      setEdges(layouted.edges);
      setIsLayouted(true);

      setTimeout(() => fitView(), 100);
    }
  }, [flowData, isNewFlow, isLayouted, setNodes, setEdges, fitView]);

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: '#94a3b8', strokeWidth: 2 },
          },
          eds,
        ),
      ),
    [setEdges],
  );

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: `node_${Date.now()}`,
        type: 'custom',
        position,
        data: {
          nodeType: type,
          text: type === 'MESSAGE' ? 'Nova Mensagem' : undefined,
          prompt: ['MENU', 'SURVEY', 'INPUT'].includes(type) ? 'Nova Pergunta' : undefined,
          options: type === 'MENU' ? ['Opção 1'] : undefined,
          variableName: type === 'INPUT' ? 'nome_var' : undefined,
          type: type === 'ACTION' ? 'webhook' : undefined,
          flowId: (type === 'REDIRECT' || type === 'CHANNEL_REDIRECT') ? '' : undefined,
          channelId: (type === 'CHANNEL_REDIRECT' || type === 'CHANNEL_NOTIFY') ? '' : undefined,
          phoneVariable: type === 'CHANNEL_NOTIFY' ? 'phone' : undefined,
          message: (type === 'CHANNEL_REDIRECT' || type === 'CHANNEL_NOTIFY') ? '' : undefined,
          integrationId: type === 'INTEGRATION' ? '' : undefined,
          responseVariable: (type === 'INTEGRATION' || type === 'HTTP_REQUEST') ? 'api_response' : undefined,
          method: type === 'HTTP_REQUEST' ? 'GET' : undefined,
          url: type === 'HTTP_REQUEST' ? '' : undefined,
          headers: type === 'HTTP_REQUEST' ? [] : undefined,
          body: type === 'HTTP_REQUEST' ? '' : undefined,
          queueId: (type === 'HANDOFF' || type === 'HUMAN_HANDOFF') ? '' : undefined,
          priority: (type === 'HANDOFF' || type === 'HUMAN_HANDOFF') ? 0 : undefined,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes],
  );

  const onSelectionChange = useCallback(({ nodes, edges }: any) => {
    if (nodes.length > 0) setSelectedElement(nodes[0]);
    else if (edges.length > 0) setSelectedElement(edges[0]);
    else setSelectedElement(null);
  }, []);

  const deleteElement = useCallback(
    (id: string, isNode: boolean) => {
      if (isNode) {
        if (id === 'node_start') {
          alert('Não é possível excluir o nó de Início.');
          return;
        }
        setNodes((nds) => nds.filter((n) => n.id !== id));
        setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      } else {
        setEdges((eds) => eds.filter((e) => e.id !== id));
      }
      setSelectedElement(null);
    },
    [setNodes, setEdges],
  );

  const updateElement = useCallback(
    (id: string, newData: any, isNode: boolean) => {
      if (isNode) {
        setNodes((nds) =>
          nds.map((n) => (n.id === id ? { ...n, data: newData } : n)),
        );
        setSelectedElement((prev: any) =>
          prev?.id === id ? { ...prev, data: newData } : prev,
        );
      } else {
        setEdges((eds) =>
          eds.map((e) => {
            if (e.id === id) {
              const updated = { ...e, ...newData };
              if (newData.label) {
                updated.labelStyle = {
                  fill: '#475569',
                  fontWeight: 600,
                  fontSize: 12,
                };
                updated.labelBgStyle = { fill: '#f8fafc', fillOpacity: 0.8 };
              }
              return updated;
            }
            return e;
          }),
        );
        setSelectedElement((prev: any) =>
          prev?.id === id ? { ...prev, ...newData } : prev,
        );
      }
    },
    [setNodes, setEdges],
  );

  const handleSaveFlow = () => {
    const payloadNodes: any = {};
    nodes.forEach((n) => {
      payloadNodes[n.id] = {
        id: n.id,
        type: n.data.nodeType,
        position: n.position,
        data: { ...n.data },
      };
    });

    const payloadEdges = edges.map((edge) => {
      const baseEdge: any = {
        id: edge.id,
        source: edge.source,
        target: edge.target,
      };
      if (edge.label) {
        baseEdge.condition = edge.label;
      }
      return baseEdge;
    });

    const savePayload: TCreateFlowPayload = {
      name: flowName,
      description: flowDescription,
      organizationId: organizationId,
      nodes: payloadNodes,
      edges: payloadEdges,
      isActive: true,
    };

    if (isNewFlow) {
      createMutation.mutate(savePayload);
    } else {
      updateMutation.mutate({ id: flowId as string, data: savePayload });
    }
  };

  // Heatmap integration: Merge nodes state with real-time stats
  const nodesWithStats = React.useMemo(() => {
    return nodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        count: statsMap?.[node.id] || 0,
      },
    }));
  }, [nodes, statsMap]);

  const getFlowVariables = () => {
    const vars = new Set<string>();
    nodes.forEach(node => {
      if (node.data.variableName) vars.add(node.data.variableName as string);
      if (node.data.phoneVariable) vars.add(node.data.phoneVariable as string);
      if (node.data.responseVariable) vars.add(node.data.responseVariable as string);
      if (node.data.resultVariable) vars.add(node.data.resultVariable as string);
    });
    return Array.from(vars);
  };

  if (isLoading && !isNewFlow) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-slate-400">
        Carregando Fluxo...
      </div>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-50 dark:bg-slate-900 overflow-hidden">
      {/* HEADER BAR */}
      <header className="h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-4 flex items-center justify-between shadow-sm z-20 shrink-0">
        <div className="flex items-center gap-4 flex-1">
          <Link
            to={`/bots/${flowData?.organizationId}`}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full text-gray-500 dark:text-slate-400 transition-colors"
            title="Voltar"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="flex flex-col gap-1 w-full max-w-md">
            <input
              type="text"
              value={flowName}
              onChange={(e) => setFlowName(e.target.value)}
              className="text-lg font-bold text-gray-800 dark:text-slate-100 bg-transparent border-none focus:ring-0 p-0 outline-none"
              placeholder="Nome do Fluxo"
            />
            <input
              type="text"
              value={flowDescription}
              onChange={(e) => setFlowDescription(e.target.value)}
              className="text-xs text-gray-500 dark:text-slate-400 bg-transparent border-none focus:ring-0 p-0 outline-none w-full"
              placeholder="Descrição do Fluxo"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsVariablesModalOpen(true)}
            className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-md font-medium text-sm transition-colors"
          >
            <ClipboardList size={16} />
            Ver Variáveis
          </button>
          <button
            onClick={() => setIsSimulatorOpen(true)}
            className="flex items-center gap-2 bg-slate-800 dark:bg-slate-100 hover:bg-slate-900 dark:hover:bg-white text-white dark:text-slate-900 px-4 py-2 rounded-md font-medium text-sm transition-colors shadow-lg shadow-slate-200 dark:shadow-none"
          >
            <Play size={16} fill="currentColor" />
            Simular
          </button>
          <button
            onClick={handleSaveFlow}
            disabled={isSaving}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={16} />
            {isSaving ? 'Salvando...' : 'Salvar Fluxo'}
          </button>
          {!isNewFlow && (
            <button
              onClick={() => publishMutation.mutate()}
              disabled={publishMutation.isPending}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors disabled:opacity-50"
            >
              <Send size={16} />
              {publishMutation.isPending ? 'Publicando...' : 'Publicar'}
            </button>
          )}
        </div>
      </header>

      {/* EDITOR AREA */}
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar />
        <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodesWithStats}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onSelectionChange={onSelectionChange}
            fitView
            attributionPosition="bottom-right"
          >
            <Background color="#cbd5e1" gap={16} />
            <Controls />
            <MiniMap
              zoomable
              pannable
              nodeColor="#e2e8f0"
              maskColor="rgba(248, 250, 252, 0.7)"
            />
          </ReactFlow>
        </div>
        <PropertiesPanel
          selectedElement={selectedElement}
          updateElement={updateElement}
          deleteElement={deleteElement}
          organizationId={organizationId}
          testRequestLoading={testRequestLoading}
          setTestRequestLoading={setTestRequestLoading}
          testRequestResult={testRequestResult}
          setTestRequestResult={setTestRequestResult}
          testDBQueryLoading={testDBQueryLoading}
          setTestDBQueryLoading={setTestDBQueryLoading}
          testDBQueryResult={testDBQueryResult}
          setTestDBQueryResult={setTestDBQueryResult}
        />
      </div>

      {/* VARIABLES MODAL */}
      {isVariablesModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg w-[450px] shadow-xl relative max-h-[80vh] flex flex-col">
            <button onClick={() => setIsVariablesModalOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
              <XCircle size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100 border-b pb-2 dark:border-slate-700">Variáveis</h2>

            <div className="flex-1 overflow-y-auto pr-2">

              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                  <Zap size={16} className="text-yellow-500" /> Variáveis de Sessão (Padrão)
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
                  Estas variáveis são geradas automaticamente pelo sistema:
                </p>
                <ul className="space-y-2">
                  <li className="bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded border border-blue-200 dark:border-blue-800/50 flex justify-between items-center text-sm font-mono text-blue-800 dark:text-blue-300">
                    <span>nome</span>
                    <span className="text-xs text-blue-600/70 dark:text-blue-400/70 font-sans">Nome do Contato</span>
                  </li>
                  <li className="bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded border border-blue-200 dark:border-blue-800/50 flex justify-between items-center text-sm font-mono text-blue-800 dark:text-blue-300">
                    <span>telefone</span>
                    <span className="text-xs text-blue-600/70 dark:text-blue-400/70 font-sans">Número/ID (ex: 5511999999999)</span>
                  </li>
                  <li className="bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded border border-blue-200 dark:border-blue-800/50 flex justify-between items-center text-sm font-mono text-blue-800 dark:text-blue-300">
                    <span>protocolo</span>
                    <span className="text-xs text-blue-600/70 dark:text-blue-400/70 font-sans">Protocolo de Atendimento</span>
                  </li>
                  <li className="bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded border border-blue-200 dark:border-blue-800/50 flex justify-between items-center text-sm font-mono text-blue-800 dark:text-blue-300">
                    <span>canal</span>
                    <span className="text-xs text-blue-600/70 dark:text-blue-400/70 font-sans">Canal (WHATSAPP, WEB)</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                  <List size={16} className="text-indigo-500" /> Variáveis do Fluxo
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
                  Variáveis criadas/declaradas nos nós deste fluxo:
                </p>
                {getFlowVariables().length === 0 ? (
                  <div className="text-sm text-gray-400 text-center py-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">Nenhuma variável detectada seste fluxo.</div>
                ) : (
                  <ul className="space-y-2">
                    {getFlowVariables().map(v => (
                      <li key={v} className="bg-slate-50 dark:bg-slate-700 px-3 py-2 rounded border border-slate-200 dark:border-slate-600 text-sm font-mono text-slate-800 dark:text-slate-200">
                        {v}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <FlowSimulator
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        flowId={flowId || 'preview'}
        nodes={(() => {
          const res: any = {};
          nodes.forEach(n => {
            res[n.id] = { id: n.id, type: n.data.nodeType, data: n.data };
          });
          return res;
        })()}
        edges={edges.map(e => ({ id: e.id, source: e.source, target: e.target, condition: e.label }))}
      />

    </div>
  );
};

export default function FlowEditorScreen() {
  return (
    <ReactFlowProvider>
      <FlowEditorContent />
    </ReactFlowProvider>
  );
}
