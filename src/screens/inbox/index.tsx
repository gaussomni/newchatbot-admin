import React, { useState, useEffect, useRef, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Inbox, CheckSquare, Search, Image as ImageIcon, FileText, RotateCw,
  Loader2, X, Check, Headphones, Volume2, VolumeX, Volume1, LogOut,
  Zap, MessageSquare, Mail, Phone, ExternalLink, Paperclip, Smile, Mic, Send
} from 'lucide-react';
import { formatTime } from '../../helpers';
import useAuth from '../../hooks/useAuth';

interface Ticket {
  _id: string;
  sessionId: string;
  identifier: string;
  channel: string;
  variables: any;
  lastInteractionAt: number;
  operatorId?: string;
  status?: 'OPEN' | 'CLOSED' | 'PENDING';
}

interface ChatMessage {
  _id: string;
  direction: 'IN' | 'OUT';
  type?: string;
  content: any;
  createdAt: string;
  readAt?: string;
  isInternal?: boolean;
  metadata?: { operatorId?: string, internalFrom?: string };
}

export default function InboxScreen() {
  const { user, closeAuth } = useAuth();
  const [status, setStatus] = useState<'ONLINE' | 'PAUSED' | 'OFFLINE'>('OFFLINE');
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem('inbox_muted') === 'true');
  const [volume, setVolume] = useState(() => Number(localStorage.getItem('inbox_volume') || '0.5'));
  const socketRef = useRef<Socket | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [closedTickets, setClosedTickets] = useState<Ticket[]>([]);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({});
  const [inputValue, setInputValue] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [resolvedPage, setResolvedPage] = useState(1);
  const [resolvedMetadata, setResolvedMetadata] = useState({ total: 0, totalPages: 0 });
  const [availablePauseReasons, setAvailablePauseReasons] = useState<any[]>([]);
  const [pauseExpiry, setPauseExpiry] = useState<Date | null>(null);
  const [pauseReasonName, setPauseReasonName] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // UI Navigation State
  const [activeMainTab, setActiveMainTab] = useState<'ABERTAS' | 'RESOLVIDOS' | 'BUSCA'>('ABERTAS');
  const [activeSubTab, setActiveSubTab] = useState<'ATENDENDO' | 'AGUARDANDO'>('ATENDENDO');
  const [showRightPanel, setShowRightPanel] = useState(true);

  // Modals State
  const [isTabulationModalOpen, setIsTabulationModalOpen] = useState(false);
  const [tabulationText, setTabulationText] = useState('');
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferTarget, setTransferTarget] = useState<{ operatorId?: string, queueId?: string }>({});
  const [queues, setQueues] = useState<any[]>([]);
  const [availableOperators, setAvailableOperators] = useState<any[]>([]);
  const [isTransferring, setIsTransferring] = useState(false);

  // Quick Messages
  const [quickMessages, setQuickMessages] = useState<any[]>([]);
  const [isQuickMessagesOpen, setIsQuickMessagesOpen] = useState(false);
  const [quickMessageSearch, setQuickMessageSearch] = useState('');

  // Persist settings & Audio Setup
  useEffect(() => {
    localStorage.setItem('inbox_muted', String(isMuted));
    localStorage.setItem('inbox_volume', String(volume));
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
  }, [isMuted, volume]);

  useEffect(() => {
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
  }, []);

  // Keyboard shortcut for Quick Messages (/)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Deu '/', não está em nenhum input/textarea, não tem modificador
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsQuickMessagesOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Socket Logic
  useEffect(() => {
    let userId = user?.id || (user as any)?._id;
    if (!userId) return;

    const chatApiUrl = import.meta.env.PUBLIC_CHAT_API || 'http://localhost:5002';
    const newSocket = io(`${chatApiUrl}/livechat`, { transports: ['websocket', 'polling'] });

    newSocket.on('connect', () => {
      console.log('Socket connected to /livechat');
      newSocket.emit('authenticate', { userId });
    });

    newSocket.on('authenticated', (data) => {
      setStatus(data.status);
      if (data.currentPauseExpiry) setPauseExpiry(new Date(data.currentPauseExpiry));
      if (data.currentPauseReason) setPauseReasonName(data.currentPauseReason);
    });

    newSocket.on('existingTickets', (ticketList: Ticket[]) => {
      console.log('Existing tickets received:', ticketList.length);
      setTickets(ticketList);
    });

    newSocket.on('newTicket', (ticket: Ticket) => {
      console.log('New ticket received:', ticket.sessionId);
      setTickets((prev) => [...prev.filter(t => t.sessionId !== ticket.sessionId), ticket]);
    });

    newSocket.on('newMessage', (data: { session: Ticket, message: ChatMessage }) => {
      console.log('New message received for:', data.session.sessionId);
      setMessages((prev) => {
        const existing = prev[data.session.sessionId] || [];
        return { ...prev, [data.session.sessionId]: [...existing, data.message] };
      });
      setTickets(prev => {
        const index = prev.findIndex(t => t.sessionId === data.session.sessionId);
        if (index > -1) {
          const updated = [...prev];
          updated[index] = { ...updated[index], ...data.session };
          return updated;
        }
        return [data.session, ...prev];
      });
      if (data.message.direction === 'IN' && (document.hidden)) {
        if (!isMuted && audioRef.current) audioRef.current.play().catch(() => { });
      }
    });

    newSocket.on('newTicketGlobal', (ticket: Ticket) => {
      console.log('Global ticket received:', ticket.sessionId);
      if (!isMuted && audioRef.current) audioRef.current.play().catch(() => { });
    });

    newSocket.on('messageSent', (msg: ChatMessage & { sessionId: string }) => {
      console.log('Message sent confirmed:', msg.sessionId);
      setMessages((prev) => {
        const existing = prev[msg.sessionId] || [];
        return { ...prev, [msg.sessionId]: [...existing, msg] };
      });
      setInputValue('');
    });

    newSocket.on('historyLoaded', (data: { sessionId: string, messages: ChatMessage[] }) => {
      setMessages((prev) => ({ ...prev, [data.sessionId]: data.messages }));
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });

    newSocket.on('newTicketGlobal', (ticket: Ticket) => {
      setTickets(prev => {
        const index = prev.findIndex(t => t.sessionId === ticket.sessionId);
        if (index > -1) {
          const updated = [...prev];
          updated[index] = { ...updated[index], ...ticket };
          return updated;
        }
        return [ticket, ...prev];
      });
    });

    newSocket.on('statusUpdated', (data: any) => {
      setStatus(data.status);
      setPauseReasonName(data.currentPauseReason || null);
      setPauseExpiry(data.currentPauseExpiry ? new Date(data.currentPauseExpiry) : null);
      if (data.status !== 'PAUSED') setTimeLeft(null);
    });

    newSocket.on('pauseReasonsLoaded', (reasons: any[]) => {
      setAvailablePauseReasons(reasons);
    });

    newSocket.on('ticketClosed', (data: { sessionId: string }) => {
      setTickets((prev) => prev.filter(t => t.sessionId !== data.sessionId));
      setActiveTicket(current => current?.sessionId === data.sessionId ? null : current);
    });

    newSocket.on('userTyping', (data: { sessionId: string; isTyping: boolean }) => {
      setTypingUsers(prev => ({ ...prev, [data.sessionId]: data.isTyping }));
    });

    newSocket.on('closedTicketsLoaded', (data: { sessions: any[] }) => {
      setClosedTickets(data.sessions);
    });

    socketRef.current = newSocket;
    return () => {
      console.log('[FRONT_DEBUG] Cleaning up socket');
      newSocket.disconnect();
      socketRef.current = null;
    };
  }, [user?.id || (user as any)?._id]);

  // Countdown timer for pauses
  useEffect(() => {
    if (status !== 'PAUSED' || !pauseExpiry) {
      setTimeLeft(null);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = pauseExpiry.getTime() - now;

      if (distance < 0) {
        setTimeLeft('00:00');
        return;
      }

      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [status, pauseExpiry]);

  // Load Metadata
  useEffect(() => {
    const orgId = user?.organizations?.[0] || (user as any)?.organizationId;
    if (!orgId) return;

    import('../../services/flows/queues.service').then(({ getQueuesService }) => getQueuesService(orgId, 1, 100).then(res => setQueues(res.data)));
    import('../../services/users').then(({ getUsersService }) => getUsersService({ organizationId: orgId, limit: 100 }).then(res => setAvailableOperators(res.data)));
    import('../../services/quick-messages.service').then(({ getQuickMessagesService }) => getQuickMessagesService(orgId).then(res => setQuickMessages(res.data)));
  }, [user]);

  // Handlers
  const handleStatusChange = (newStatus: 'ONLINE' | 'PAUSED' | 'OFFLINE', reason?: string) => {
    setStatus(newStatus);
    if (newStatus === 'ONLINE' && Notification.permission === 'default') Notification.requestPermission();
    if (socketRef.current && user) {
      socketRef.current.emit('setStatus', {
        userId: user.id || (user as any)._id,
        status: newStatus,
        reason
      });
    }
  };

  const handleTyping = (val: string) => {
    setInputValue(val);
    if (socketRef.current && activeTicket) {
      socketRef.current.emit('operatorTyping', { sessionId: activeTicket.sessionId, isTyping: val.length > 0 });
    }
    if (val.endsWith('/')) setIsQuickMessagesOpen(true);
  };

  const handleSend = () => {
    if (!inputValue.trim() || !activeTicket || !socketRef.current) return;
    socketRef.current.emit('sendToUser', {
      sessionId: activeTicket.sessionId,
      text: inputValue,
      operatorId: user?.id || (user as any)?._id,
      isInternal: isInternalNote
    });
    setInputValue('');
  };

  const selectTicket = (ticket: Ticket) => {
    setActiveTicket(ticket);
    setInputValue('');
    setIsInternalNote(false);

    if (socketRef.current) {
      socketRef.current.emit('loadHistory', {
        sessionId: ticket.sessionId,
        _id: ticket._id
      });
    }
  };

  const handleTransfer = () => {
    if (!activeTicket || !socketRef.current || (!transferTarget.operatorId && !transferTarget.queueId)) return;
    socketRef.current.emit('transferTicket', {
      sessionId: activeTicket.sessionId,
      targetOperatorId: transferTarget.operatorId,
      targetQueueId: transferTarget.queueId,
      operatorId: user?.id || (user as any)?._id
    });
    setIsTransferModalOpen(false);
  };

  const confirmCloseTicket = () => {
    if (!activeTicket || !socketRef.current) return;
    socketRef.current.emit('closeTicket', {
      sessionId: activeTicket.sessionId,
      operatorId: user?.id || (user as any)?._id,
      tabulation: tabulationText.trim()
    });
    setIsTabulationModalOpen(false);
  };

  const currentList = activeMainTab === 'RESOLVIDOS' ? (closedTickets || []) : tickets;

  const filteredTickets = useMemo(() => {
    return (currentList || []).filter(t => {
      if (activeMainTab === 'RESOLVIDOS') return true;
      const isMine = t.operatorId === (user?.id || (user as any)?._id);
      if (activeSubTab === 'ATENDENDO') return isMine;
      if (activeSubTab === 'AGUARDANDO') return !t.operatorId;
      return true;
    }).filter(t => {
      const name = ticketName(t);
      return name.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [currentList, activeSubTab, searchQuery, user, activeMainTab]);

  function ticketName(t: Ticket) {
    return t.variables?.nome || t.variables?.name || t.identifier || 'Desconhecido';
  }

  // Handle setStatus with reason
  const handleSetStatusWithReason = (newStatus: 'ONLINE' | 'PAUSED' | 'OFFLINE', reason?: string) => {
    setStatus(newStatus);
    if (socketRef.current && user) {
      socketRef.current.emit('setStatus', {
        userId: user.id || (user as any)._id,
        status: newStatus,
        reason: reason
      });
    }
  };

  const PAUSE_REASONS = ['Almoço', 'Descanso', 'Treinamento', 'Feedback', 'Banheiro', 'Outros'];
  const [isPauseMenuOpen, setIsPauseMenuOpen] = useState(false);

  const C = {
    bg: '#f8fafc',
    bg100: '#ffffff',
    bg200: '#f1f5f9',
    bg300: '#e2e8f0',
    border: '#e2e8f0',
    accent: '#6366f1',
    accentLight: '#eef2ff',
    text: '#1e293b',
    textMuted: '#64748b',
    textDim: '#94a3b8',
    green: '#10b981',
    amber: '#f59e0b',
    red: '#f43f5e',
  };
  type Message = {
    content: {
      text?: string;
      content?: string;
      type?: string;
      duration?: string;
      options?: any[];
    };
  }
  const msgContent = (msg: Message) => {
    if (!msg.content) return null;

    const textStyle = { margin: 0, fontSize: 13, lineHeight: 1.5 };

    if (msg.content?.type === 'text' || msg.content?.type === 'menu' || msg.content?.text) {
      let text = msg.content?.text || msg.content?.content || 'Sem conteúdo'
      return (
        <div style={textStyle}>
          {text.split('\n').map((line, i) => (
            <React.Fragment key={i}>
              {line}
              <br />
            </React.Fragment>
          ))}
        </div>
      )
    }
    if (typeof msg.content === 'string') {
      return <div style={textStyle}>{msg.content}</div>
    }
    if (msg.content?.type === 'handoff') {
      return <div style={textStyle}>🏷️ Transferido para Atendimento Humano</div>
    }
    if (msg.content?.type === 'survey') {
      return <div style={textStyle}>{msg.content.content || ''}</div>
    }
    if (msg.content?.type === 'waiting') {
      return <div style={textStyle}>⏳ Aguardando - {msg.content?.duration}s</div>
    }

    return null;
  }
  return (
    <div style={{ display: 'flex', height: '100vh', background: C.bg, overflow: 'hidden' }} className="inbox-container">
      {/* ── Col 1: Icon Sidebar ────────────────────────────────────────── */}
      <div style={{ width: 68, background: C.bg100, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', gap: 20 }}>
        <div style={{ width: 40, height: 40, background: C.accent, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src="/attimo-writemode.png" alt="Logo" style={{ height: 24, filter: 'invert(1)' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
          {[
            { id: 'ABERTAS', icon: Inbox },
            { id: 'BUSCA', icon: Search },
            { id: 'MENTIONS', icon: MessageSquare },
            { id: 'RESOLVIDOS', icon: CheckSquare },
          ].map((tab, i) => {
            const isActive = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveMainTab(tab.id as any);
                  if (tab.id === 'RESOLVIDOS') {
                    // Logic to load closed tickets if needed
                    if (socketRef.current && user) {
                      socketRef.current.emit('loadClosedTickets', {
                        userId: user.id || (user as any)._id,
                        page: 1,
                        limit: 10
                      });
                    }
                  }
                }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isActive ? C.accentLight : 'transparent',
                  color: isActive ? C.accent : C.textDim,
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <tab.icon size={20} />
              </button>
            );
          })}
        </div>
        <button onClick={closeAuth} style={{ width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', color: C.red, border: 'none', cursor: 'pointer' }}>
          <LogOut size={20} />
        </button>
      </div>

      {/* ── Col 2: Conversation List ───────────────────────────────────── */}
      <div style={{ width: 320, background: C.bg100, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0 }}>Conversas</h2>
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: 10,
                  fontSize: 11,
                  fontWeight: 700,
                  background: status === 'ONLINE' ? '#ecfdf5' : status === 'PAUSED' ? '#fffbeb' : '#fef2f2',
                  color: status === 'ONLINE' ? '#059669' : status === 'PAUSED' ? '#d97706' : '#dc2626',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}
                onClick={() => setIsPauseMenuOpen(!isPauseMenuOpen)}
              >
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: status === 'ONLINE' ? '#10b981' : status === 'PAUSED' ? '#f59e0b' : '#ef4444' }} />
                <span style={{ whiteSpace: 'nowrap' }}>
                  {status === 'PAUSED' && pauseReasonName ? `${pauseReasonName}` : status}
                  {status === 'PAUSED' && timeLeft && <span style={{ marginLeft: 6, fontWeight: 800, background: 'rgba(0,0,0,0.05)', padding: '2px 6px', borderRadius: 6 }}>{timeLeft}</span>}
                </span>
              </div>

              {isPauseMenuOpen && (
                <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 180, background: '#fff', borderRadius: 12, boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: `1px solid ${C.border}`, zIndex: 100 }}>
                  <button onClick={() => { handleStatusChange('ONLINE'); setIsPauseMenuOpen(false); }} style={{ width: '100%', padding: '10px 16px', textAlign: 'left', background: 'none', border: 'none', fontSize: 13, borderBottom: `1px solid ${C.bg200}`, cursor: 'pointer' }}>Disponível</button>
                  <div style={{ padding: '8px 16px', fontSize: 10, fontWeight: 800, color: C.textDim, textTransform: 'uppercase' }}>Pausas</div>
                  {availablePauseReasons.length > 0 ? (
                    availablePauseReasons.map(reason => (
                      <button key={reason._id} onClick={() => { handleStatusChange('PAUSED', reason.name); setIsPauseMenuOpen(false); }} style={{ width: '100%', padding: '8px 16px', textAlign: 'left', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer' }}>
                        {reason.name} <span style={{ fontSize: 10, opacity: 0.5 }}>({reason.duration}m)</span>
                      </button>
                    ))
                  ) : (
                    <div style={{ padding: '8px 16px', fontSize: 12, color: C.textMuted }}>Nenhuma pausa disponível</div>
                  )}
                  <button onClick={() => { handleStatusChange('OFFLINE'); setIsPauseMenuOpen(false); }} style={{ width: '100%', padding: '10px 16px', textAlign: 'left', background: 'none', border: 'none', fontSize: 13, borderTop: `1px solid ${C.bg200}`, color: C.red, cursor: 'pointer' }}>Sair / Offline</button>
                </div>
              )}
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.textDim }} />
            <input
              placeholder="Buscar..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', background: C.bg200, border: 'none', borderRadius: 10, padding: '10px 12px 10px 36px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', padding: '0 10px', borderBottom: `1px solid ${C.border}` }}>
          {[
            { id: 'ATENDENDO', label: 'Meus', count: tickets.filter(t => t.operatorId === (user?.id || (user as any)?._id)).length },
            { id: 'AGUARDANDO', label: 'Espera', count: tickets.filter(t => !t.operatorId).length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{ flex: 1, padding: '14px 0', fontSize: 12, fontWeight: 700, color: activeSubTab === tab.id ? C.accent : C.textDim, border: 'none', background: 'none', borderBottom: `2px solid ${activeSubTab === tab.id ? C.accent : 'transparent'}`, cursor: 'pointer' }}
            >
              {tab.label} <span style={{ fontSize: 10, opacity: 0.5 }}>({tab.count})</span>
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }} className="inbox-scrollbar">
          {filteredTickets.map(ticket => {
            const isActive = activeTicket?.sessionId === ticket.sessionId;
            const lastMsg = (messages[ticket.sessionId] || []).slice(-1)[0];
            return (
              <div
                key={ticket.sessionId}
                onClick={() => selectTicket(ticket)}
                style={{ padding: '16px 20px', borderBottom: `1px solid ${C.border}`, cursor: 'pointer', background: isActive ? C.accentLight : 'transparent', position: 'relative' }}
              >
                {isActive && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: C.accent }} />}
                <div style={{ display: 'flex', gap: 12 }}>
                  <Avatar name={ticket.variables?.nome || ticket.identifier} size={40} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 13, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ticket.variables?.nome || ticket.identifier}</span>
                      <span style={{ fontSize: 10, color: C.textDim }}>{formatTime(ticket.lastInteractionAt)}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, color: C.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {lastMsg?.content?.text || 'Sem mensagens'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Col 3: Chat Area ────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg100 }}>
        {activeTicket ? (
          <>
            <div style={{ height: 68, padding: '0 24px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={activeTicket.variables?.nome || activeTicket.identifier} size={36} />
                <div>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{activeTicket.variables?.nome || activeTicket.identifier}</h3>
                  <span style={{ fontSize: 11, color: C.textMuted }}>via {activeTicket.channel}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setIsTransferModalOpen(true)} style={{ padding: '8px 14px', borderRadius: 8, background: C.bg200, border: `1px solid ${C.border}`, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}><RotateCw size={16} /> Transferir</button>
                <button onClick={() => setIsTabulationModalOpen(true)} style={{ padding: '8px 16px', borderRadius: 8, background: C.green, color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}><Check size={16} /> Resolver</button>
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16, background: '#f8fafc' }} className="inbox-scrollbar">
              {(messages[activeTicket.sessionId] || []).map((msg, idx) => {
                const isOut = msg.direction === 'OUT';
                const content = msgContent(msg);
                if (!content && !msg.isInternal) return null;

                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: isOut ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '70%',
                      background: msg.isInternal ? '#fffceb' : (isOut ? C.accent : C.bg100),
                      color: isOut && !msg.isInternal ? '#fff' : C.text,
                      padding: '10px 14px',
                      borderRadius: isOut ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      border: msg.isInternal ? '1px solid #fde68a' : `1px solid ${C.border}`,
                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                    }}>
                      {msg.isInternal && <div style={{ fontSize: 9, fontWeight: 700, color: C.amber, textTransform: 'uppercase', marginBottom: 4 }}>Nota Interna</div>}
                      {content}
                      {msg.content?.options && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10 }}>
                          {msg.content.options.map((opt: any, i: number) => (
                            <div key={i} style={{ padding: '6px 12px', background: 'rgba(0,0,0,0.05)', borderRadius: 6, fontSize: 12 }}>{opt.label || opt}</div>
                          ))}
                        </div>
                      )}
                      {msg.content?.scale && (
                        <div style={{ display: 'flex', flexDirection: 'row', gap: 2, marginTop: 10 }}>
                          {msg.content.scale.map((opt: any, i: number) => (
                            <div key={i} style={{ padding: '6px 12px', background: 'rgba(0,0,0,0.05)', borderRadius: 6, fontSize: 12 }}>
                              {opt}
                            </div>
                          ))}
                        </div>
                      )}
                      <div style={{ textAlign: 'right', fontSize: 9, opacity: 0.6, marginTop: 4 }}>{formatTime(msg.createdAt)}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div style={{ padding: '16px 24px', borderTop: `1px solid ${C.border}` }}>
              <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
                <button onClick={() => setIsInternalNote(false)} style={{ background: 'none', border: 'none', fontSize: 13, fontWeight: 700, color: !isInternalNote ? C.accent : C.textDim, borderBottom: `2px solid ${!isInternalNote ? C.accent : 'transparent'}`, paddingBottom: 4, cursor: 'pointer' }}>Resposta</button>
                <button onClick={() => setIsInternalNote(true)} style={{ background: 'none', border: 'none', fontSize: 13, fontWeight: 700, color: isInternalNote ? C.amber : C.textDim, borderBottom: `2px solid ${isInternalNote ? C.amber : 'transparent'}`, paddingBottom: 4, cursor: 'pointer' }}>Nota Interna</button>
              </div>
              <div style={{ position: 'relative', background: C.bg, borderRadius: 12, border: `1px solid ${C.border}`, padding: 12 }}>
                <textarea
                  value={inputValue}
                  onChange={e => handleTyping(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                  placeholder="Digite sua mensagem..."
                  style={{ width: '100%', minHeight: 60, background: 'none', border: 'none', outline: 'none', resize: 'none', fontSize: 14 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button style={{ background: 'none', border: 'none', color: C.textDim }}><ImageIcon size={18} /></button>
                    <button onClick={() => setIsQuickMessagesOpen(true)} style={{ background: 'none', border: 'none', color: C.amber, cursor: 'pointer' }} title="Mensagens Rápidas (/)"><Zap size={18} /></button>
                  </div>
                  <button onClick={handleSend} style={{ background: isInternalNote ? C.amber : C.accent, color: '#fff', border: 'none', padding: '8px 20px', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>Enviar</button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.textDim }}>
            <Inbox size={64} style={{ opacity: 0.1, marginBottom: 16 }} />
            <p>Selecione uma conversa para começar</p>
          </div>
        )}
      </div>

      {/* ── Col 4: Contact Sidebar ────────────────────────────────────── */}
      {activeTicket && showRightPanel && (
        <div style={{ width: 300, background: C.bg100, borderLeft: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, borderBottom: `1px solid ${C.border}` }}>
            <Avatar name={activeTicket.variables?.nome || activeTicket.identifier} size={80} />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{activeTicket.variables?.nome || activeTicket.identifier}</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button style={{ width: 32, height: 32, borderRadius: 8, background: C.bg200, border: 'none' }}><Mail size={16} /></button>
              <button style={{ width: 32, height: 32, borderRadius: 8, background: C.bg200, border: 'none' }}><Phone size={16} /></button>
            </div>
          </div>
          <div style={{ padding: 24 }}>
            <h4 style={{ fontSize: 10, fontWeight: 800, color: C.textDim, textTransform: 'uppercase', marginBottom: 16 }}>Dados do Contato</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
              <div><span style={{ color: C.textDim }}>Canal:</span> {activeTicket.channel}</div>
              <div><span style={{ color: C.textDim }}>ID:</span> {activeTicket.identifier}</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modals ────────────────────────────────────────────────────── */}
      {isQuickMessagesOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(4px)' }} onClick={() => setIsQuickMessagesOpen(false)} />
          <div style={{ position: 'relative', width: 500, background: '#fff', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: 16, borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Mensagens Rápidas</h3>
              <X size={18} style={{ cursor: 'pointer' }} onClick={() => setIsQuickMessagesOpen(false)} />
            </div>
            <div style={{ padding: 12 }}>
              <input autoFocus placeholder="Buscar..." value={quickMessageSearch} onChange={e => setQuickMessageSearch(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 8, border: `1px solid ${C.border}`, outline: 'none' }} />
            </div>
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {quickMessages.filter(m => m.name.toLowerCase().includes(quickMessageSearch.toLowerCase())).map(msg => (
                <button key={msg._id} onClick={() => { setInputValue(msg.message); setIsQuickMessagesOpen(false); }} style={{ width: '100%', padding: '12px 20px', textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${C.bg200}`, cursor: 'pointer' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.amber }}>{msg.name}</div>
                  <div style={{ fontSize: 12, color: C.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{msg.message}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {isTransferModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)' }} onClick={() => setIsTransferModalOpen(false)} />
          <div style={{ position: 'relative', width: '100%', maxWidth: 400, background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 800 }}>Transferir</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.textDim, textTransform: 'uppercase' }}>Filas</label>
                <div style={{ maxHeight: 120, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }} className="inbox-scrollbar">
                  {queues.map(q => (
                    <button key={q._id} onClick={() => setTransferTarget({ queueId: q._id })} style={{ padding: '10px', borderRadius: 8, background: transferTarget.queueId === q._id ? C.accentLight : C.bg, border: 'none', textAlign: 'left', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>{q.name}</button>
                  ))}
                </div>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.textDim, textTransform: 'uppercase', marginTop: 12 }}>Operadores</label>
                <div style={{ maxHeight: 120, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }} className="inbox-scrollbar">
                  {availableOperators.map(op => (
                    <button key={op._id} onClick={() => setTransferTarget({ operatorId: op._id })} style={{ padding: '10px', borderRadius: 8, background: transferTarget.operatorId === op._id ? C.accentLight : C.bg, border: 'none', textAlign: 'left', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>{op.name}</button>
                  ))}
                </div>
              </div>
              <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
                <button onClick={() => setIsTransferModalOpen(false)} style={{ flex: 1, padding: '12px', borderRadius: 10, border: 'none', background: C.bg200, fontWeight: 700, cursor: 'pointer' }}>Voltar</button>
                <button onClick={handleTransfer} style={{ flex: 1, padding: '12px', borderRadius: 10, border: 'none', background: C.accent, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Confirmar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabulation Modal */}
      {isTabulationModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)' }} onClick={() => setIsTabulationModalOpen(false)} />
          <div style={{ position: 'relative', width: '100%', maxWidth: 450, background: '#fff', borderRadius: 24, overflow: 'hidden', padding: 32 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 800 }}>Finalizar Atendimento</h3>
            <p style={{ margin: '0 0 24px', fontSize: 14, color: C.textMuted }}>Adicione uma observação sobre este caso.</p>
            <textarea
              value={tabulationText}
              onChange={(e) => setTabulationText(e.target.value)}
              placeholder="O que foi resolvido?"
              style={{ width: '100%', height: 100, padding: 16, borderRadius: 12, background: C.bg, border: `1px solid ${C.border}`, resize: 'none', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            />
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button onClick={() => setIsTabulationModalOpen(false)} style={{ flex: 1, padding: '14px', borderRadius: 12, border: 'none', background: C.bg200, fontWeight: 700, cursor: 'pointer' }}>Cancelar</button>
              <button onClick={confirmCloseTicket} style={{ flex: 1, padding: '14px', borderRadius: 12, border: 'none', background: C.green, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Resolver Agora</button>
            </div>
          </div>
        </div>
      )}


      <style>{`
        .inbox-scrollbar::-webkit-scrollbar { width: 4px; }
        .inbox-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>
    </div>
  );
}

function Avatar({ name, size }: { name: string; size: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size / 2.5, background: '#ecf0f5', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size / 2.2, fontWeight: 800, flexShrink: 0 }}>
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  );
}
