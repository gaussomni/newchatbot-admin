import { Outlet } from 'react-router';
import { AppSidebar } from '../sidebar/AppSidebar';
import { NavigationGuard } from '../NavigationGuard';
import { LogOut } from 'lucide-react';
import useOrg from '../../hooks/useOrg';
import useAuth from '../../hooks/useAuth';

const APP_VERSION = __APP_VERSION__;

const LayoutAdmin = () => {
  const { user, closeAuth } = useAuth();
  const { orgName } = useOrg();
  return (
    <div className="flex h-screen bg-transparent overflow-hidden font-sans text-slate-800">
      <NavigationGuard />
      <AppSidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Premium Navbar */}
        <header className="flex items-center justify-between px-8 bg-white/40 backdrop-blur-md shrink-0 h-16 z-10">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold mb-0.5">Organização Atual</span>
              <span className="font-semibold text-slate-700 tracking-tight">
                {orgName || user?.name}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-slate-400 hover:text-indigo-600 p-2 rounded-xl hover:bg-white transition-all duration-300 shadow-sm" title="Notificações">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </button>
            <div className="h-6 w-px bg-slate-200/60 mx-1" />
            <button
              onClick={closeAuth}
              className="flex items-center gap-2 text-slate-500 hover:text-rose-600 px-4 py-2 rounded-xl hover:bg-rose-50/50 transition-all duration-300"
              title="Sair"
            >
              <LogOut size={18} />
              <span className="text-sm font-semibold">Sair</span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto px-8 py-6">
          <div className="max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-700">
            <Outlet />
          </div>
        </main>

        {/* Premium Footer */}
        <footer className="px-8 py-4 bg-white/20 text-[11px] text-slate-400 font-medium tracking-wide flex justify-between items-center shrink-0">
          <div>
            <strong>&copy; {new Date().getFullYear()} 3Corp.</strong> Todos os direitos reservados.
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            Sistemas Operacionais · v{APP_VERSION}
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LayoutAdmin;

