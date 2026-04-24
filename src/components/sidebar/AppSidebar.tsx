import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Bot, Clock, MessageSquare, Zap, ArrowLeft, Megaphone, FileText, Inbox, Users as UsersIcon, BarChart3, History, Activity, Headphones, Building2, ChevronDown, ShieldCheck } from 'lucide-react';
import { sidebarItems } from './sidebar-list';
import useAuth from '../../hooks/useAuth';
import useOrg from '../../hooks/useOrg';
import { UserRole } from '../../types/user/user';

export function AppSidebar() {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    'monitoring-group': true // Open by default
  });
  const { hasRole } = useAuth();
  const { orgId, orgName, clearOrgData } = useOrg();

  const toggleMenu = (id: string) => {
    setOpenMenus(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="w-72 flex-shrink-0 bg-white/60 backdrop-blur-xl flex flex-col h-screen overflow-hidden transition-all duration-300 z-20 border-r border-slate-200/50">
      {/* Brand Logo - Premium Area */}
      <div className="flex items-center justify-center gap-3 px-8 py-6 h-24 shrink-0">
        <img src="/attimo-writemode.png" alt="3Corp Logo" className="w-full h-auto object-contain max-h-12 brightness-110" />
      </div>

      {/* Sidebar Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col px-4 custom-scrollbar">
        {/* Organization Information Card */}
        <div className="mb-6 px-4 py-3 bg-white/40 border border-white/60 rounded-2xl shadow-sm">
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.15em] mb-1 block">Organização</span>
          <span className="text-xs text-slate-700 font-semibold truncate block">
            {orgName || (hasRole(UserRole.SYSTEM_ADMIN) ? 'Administração Global' : 'Carregando...')}
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="pb-8">
          <ul className="flex flex-col gap-1.5">
            {sidebarItems.map((item) => {
              if (item.allowedRoles && !hasRole(...item.allowedRoles)) return null;
              if (!orgId && hasRole(UserRole.SYSTEM_ADMIN) && item.id === 'organizations') return null;
              if (orgId && item.id === 'organizations') return null;

              const isHome = item.id === 'home';
              let label = item.label;
              let href = item.href;
              let icon = item.icon;
              let handleClick: any = undefined;

              if (isHome) {
                if (hasRole(UserRole.SYSTEM_ADMIN)) {
                  if (orgId) {
                    label = 'Voltar';
                    href = '/organizations';
                    icon = <ArrowLeft size={18} />;
                    handleClick = () => clearOrgData();
                  } else {
                    href = '/organizations';
                  }
                } else if (hasRole(UserRole.ORG_ADMIN, UserRole.SUPERVISOR, UserRole.SYSTEM_ADMIN)) {
                  href = `/dashboard/${orgId}`;
                } else if (hasRole(UserRole.OPERATOR)) {
                  href = `/inbox/${orgId}`;
                }
              }

              // Handle dynamic links with orgId
              if (href.startsWith('/') && orgId && !href.includes(':orgId') && !isHome) {
                href = `${href}/${orgId}`;
              }

              const hasChildren = item.children && item.children.length > 0;
              const isMenuOpen = openMenus[item.id];
              const isActive = location.pathname === href || (href !== '/' && href !== '#' && location.pathname.startsWith(href));
              const isAnyChildActive = hasChildren && item.children?.some(child => {
                const childHref = child.href.startsWith('/') && orgId ? `${child.href}/${orgId}` : child.href;
                return location.pathname.startsWith(childHref);
              });

              return (
                <li key={item.id} className="space-y-1">
                  {hasChildren ? (
                    <button
                      onClick={() => toggleMenu(item.id)}
                      className={`w-full group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${isAnyChildActive
                        ? 'bg-slate-50 text-indigo-600'
                        : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                        }`}
                    >
                      <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${isAnyChildActive ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                        {icon}
                      </span>
                      <span className="text-[13px] font-semibold tracking-tight">{label}</span>
                      <ChevronDown size={14} className={`ml-auto transition-transform duration-300 ${isMenuOpen ? 'rotate-180' : ''}`} />
                    </button>
                  ) : (
                    <Link
                      to={href}
                      onClick={handleClick}
                      className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${isActive
                        ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                        : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                        }`}
                    >
                      <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${isActive ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                        {icon}
                      </span>
                      <span className={`text-[13px] font-semibold tracking-tight ${isActive ? 'text-indigo-700' : ''}`}>{label}</span>
                      {isActive && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                    </Link>
                  )}

                  {hasChildren && isMenuOpen && (
                    <ul className="ml-9 flex flex-col gap-1 border-l border-slate-100 animate-in slide-in-from-top-2 duration-300">
                      {item.children?.map(child => {
                        let childHref = child.href;
                        if (childHref.startsWith('/') && orgId) {
                          childHref = `${childHref}/${orgId}`;
                        }
                        const isChildActive = location.pathname.startsWith(childHref);
                        return (
                          <li key={child.id}>
                            <Link
                              to={childHref}
                              className={`group flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300 ${isChildActive
                                ? 'text-indigo-600 bg-indigo-50/30 font-bold'
                                : 'text-slate-400 hover:text-indigo-500 hover:bg-slate-50/50'
                                }`}
                            >
                              <span className="flex-shrink-0">{child.icon}</span>
                              <span className="text-[12px] tracking-tight">{child.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}

            {orgId && (
              <>
                <li className="px-4 py-3 mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 opacity-60">
                  Gestão
                </li>

                {!hasRole(UserRole.OPERATOR) && (
                  <li>
                    <Link
                      to={`/inbox/${orgId}`}
                      className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/inbox/${orgId}`)
                        ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                        : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                        }`}
                    >
                      <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/inbox/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                        <Inbox size={18} />
                      </span>
                      <span className="text-[13px] font-semibold tracking-tight">Inbox</span>
                      {location.pathname.startsWith(`/inbox/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                    </Link>
                  </li>
                )}

                {/* Monitoria Group inside Gestão */}
                {(hasRole(UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR)) && (
                  <li>
                    <button
                      onClick={() => toggleMenu('monitoring-group')}
                      className={`w-full group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${openMenus['monitoring-group']
                        ? 'text-indigo-600'
                        : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                        }`}
                    >
                      <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${openMenus['monitoring-group'] ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                        <Activity size={18} />
                      </span>
                      <span className="text-[13px] font-semibold tracking-tight">Monitoria</span>
                      <ChevronDown
                        size={16}
                        className={`ml-auto transition-transform duration-300 ${openMenus['monitoring-group'] ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {openMenus['monitoring-group'] && (
                      <ul className="ml-9 mt-1 flex flex-col gap-1 border-l border-slate-100 animate-in slide-in-from-top-2 duration-300">
                        <li>
                          <Link
                            to={`/reports-operators/${orgId}`}
                            className={`group flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300 ${location.pathname.startsWith(`/reports-operators/${orgId}`)
                              ? 'text-indigo-600 bg-indigo-50/30 font-bold'
                              : 'text-slate-400 hover:text-indigo-500 hover:bg-slate-50/50'
                              }`}
                          >
                            <span className="flex-shrink-0"><ShieldCheck size={16} /></span>
                            <span className="text-[12px] tracking-tight">Status Operadores</span>
                          </Link>
                        </li>
                        <li>
                          <Link
                            to={`/reports-queues/${orgId}`}
                            className={`group flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300 ${location.pathname.startsWith(`/reports-queues/${orgId}`)
                              ? 'text-indigo-600 bg-indigo-50/30 font-bold'
                              : 'text-slate-400 hover:text-indigo-500 hover:bg-slate-50/50'
                              }`}
                          >
                            <span className="flex-shrink-0"><Headphones size={16} /></span>
                            <span className="text-[12px] tracking-tight">Performance de Filas</span>
                          </Link>
                        </li>
                        <li>
                          <Link
                            to={`/reports-productivity/${orgId}`}
                            className={`group flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300 ${location.pathname.startsWith(`/reports-productivity/${orgId}`)
                              ? 'text-indigo-600 bg-indigo-50/30 font-bold'
                              : 'text-slate-400 hover:text-indigo-500 hover:bg-slate-50/50'
                              }`}
                          >
                            <span className="flex-shrink-0"><BarChart3 size={16} /></span>
                            <span className="text-[12px] tracking-tight">Produtividade de Operadores</span>
                          </Link>
                        </li>
                      </ul>
                    )}
                  </li>
                )}

                {(hasRole(UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR)) && (
                  <li>
                    <Link
                      to={`/reports/${orgId}`}
                      className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/reports/${orgId}`)
                        ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                        : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                        }`}
                    >
                      <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/reports/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                        <BarChart3 size={18} />
                      </span>
                      <span className="text-[13px] font-semibold tracking-tight">Relatórios</span>
                      {location.pathname.startsWith(`/reports/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                    </Link>
                  </li>
                )}

                {(hasRole(UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN)) && (
                  <>
                    <li className="px-4 py-3 mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 opacity-60">
                      Configurações
                    </li>

                    <li>
                      <Link
                        to={`/organization/settings/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/organization/settings/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/organization/settings/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <Building2 size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Organização</span>
                        {location.pathname.startsWith(`/organization/settings/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>

                    {(hasRole(UserRole.ORG_ADMIN) || hasRole(UserRole.SYSTEM_ADMIN)) && (
                      <li>
                        <Link
                          to={`/bots/${orgId}`}
                          className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/bots/${orgId}`)
                            ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                            : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                            }`}
                        >
                          <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/bots/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                            <Bot size={18} />
                          </span>
                          <span className="text-[13px] font-semibold tracking-tight">Bots</span>
                          {location.pathname.startsWith(`/bots/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                        </Link>
                      </li>
                    )}

                    <li>
                      <Link
                        to={`/channels/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/channels/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/channels/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <MessageSquare size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Canais</span>
                        {location.pathname.startsWith(`/channels/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={`/queues/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/queues/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/queues/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <Headphones size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Filas</span>
                        {location.pathname.startsWith(`/queues/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={`/pause-reasons/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/pause-reasons/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/pause-reasons/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <Clock size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Gestão de Pausas</span>
                        {location.pathname.startsWith(`/pause-reasons/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={`/integrations/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/integrations/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/integrations/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <Zap size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Integrações</span>
                        {location.pathname.startsWith(`/integrations/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>

                    <li>
                      <Link
                        to={`/templates/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/templates/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/templates/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <FileText size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Templates</span>
                        {location.pathname.startsWith(`/templates/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={`/quick-messages/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/quick-messages/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/quick-messages/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <Zap size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Mensagens Rápidas</span>
                        {location.pathname.startsWith(`/quick-messages/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={`/campaigns/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/campaigns/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/campaigns/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <Megaphone size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Campanhas</span>
                        {location.pathname.startsWith(`/campaigns/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={`/users/${orgId}`}
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith(`/users/${orgId}`)
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith(`/users/${orgId}`) ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <UsersIcon size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Usuários</span>
                        {location.pathname.startsWith(`/users/${orgId}`) && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>

                    <li>
                      <Link
                        to="/audit-logs"
                        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 ${location.pathname.startsWith('/audit-logs')
                          ? 'bg-white shadow-md shadow-indigo-100/50 border border-indigo-100/50 text-indigo-600'
                          : 'text-slate-500 hover:bg-white/50 hover:text-indigo-500'
                          }`}
                      >
                        <span className={`flex-shrink-0 flex items-center justify-center transition-transform duration-300 ${location.pathname.startsWith('/audit-logs') ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                          <History size={18} />
                        </span>
                        <span className="text-[13px] font-semibold tracking-tight">Auditoria</span>
                        {location.pathname.startsWith('/audit-logs') && <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-300" />}
                      </Link>
                    </li>
                  </>
                )}
              </>
            )}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
