import { useState, useEffect } from 'react';
import { Save, Globe, Palette, Monitor, Sun, Moon, Settings, CheckCircle2 } from 'lucide-react';
import { useTheme } from '@3CorpDev/storybook-components';
import { useTranslation } from 'react-i18next';

export default function SettingsScreen() {
  const { preference, setPreference } = useTheme();
  const { i18n } = useTranslation();
  const [theme, setTheme] = useState(preference || 'light');
  const [language, setLanguage] = useState(i18n.language || 'pt-BR');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (preference) setTheme(preference);
  }, [preference]);

  const handleSave = () => {
    setIsSaving(true);
    setPreference(theme as any);
    i18n.changeLanguage(language);
    localStorage.setItem('i18nextLng', language);
    
    setTimeout(() => {
      setIsSaving(false);
      // Premium notification or alert would go here
    }, 800);
  };

  return (
    <div className="min-h-screen p-8 lg:p-12 relative overflow-hidden bg-transparent">
      {/* Ambient backgrounds */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/20 blur-[120px] rounded-full -z-10" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-50/10 blur-[100px] rounded-full -z-10" />

      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
               <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
                  <Settings size={22} />
               </div>
               <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                 Configurações
               </h1>
            </div>
            <p className="text-slate-500 font-medium ml-1">Personalize sua experiência na plataforma.</p>
          </div>
          
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="premium-gradient text-white px-8 py-4 rounded-2xl shadow-lg shadow-indigo-100 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 text-xs font-black uppercase tracking-widest disabled:opacity-50"
          >
            {isSaving ? <CheckCircle2 size={18} className="animate-pulse" /> : <Save size={18} />}
            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>

        <div className="glass-card overflow-hidden animate-in fade-in zoom-in-95 duration-500 border-white/60">
          <div className="p-10 space-y-12">
            
            {/* Theme Section */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Palette size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight">
                  Tema Visual
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  onClick={() => setTheme('light')}
                  className={`flex flex-col items-start p-8 rounded-3xl transition-all duration-300 border-2 text-left relative overflow-hidden group ${
                    theme === 'light'
                      ? 'border-indigo-600 bg-white shadow-premium'
                      : 'border-slate-50 bg-slate-50/30 hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <div className={`p-3 rounded-2xl mb-4 transition-colors ${theme === 'light' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-white text-slate-400'}`}>
                    <Sun size={24} />
                  </div>
                  <div className="space-y-1">
                    <span className={`block font-black tracking-tight ${theme === 'light' ? 'text-indigo-600' : 'text-slate-800'}`}>Modo Claro</span>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Padrão Corporativo</span>
                  </div>
                  {theme === 'light' && (
                    <div className="absolute top-6 right-6 text-indigo-600">
                       <CheckCircle2 size={24} />
                    </div>
                  )}
                </button>

                <button
                  onClick={() => setTheme('dark')}
                  className={`flex flex-col items-start p-8 rounded-3xl transition-all duration-300 border-2 text-left relative overflow-hidden group ${
                    theme === 'dark'
                      ? 'border-indigo-600 bg-white shadow-premium'
                      : 'border-slate-50 bg-slate-50/30 hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <div className={`p-3 rounded-2xl mb-4 transition-colors ${theme === 'dark' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-white text-slate-400'}`}>
                    <Moon size={24} />
                  </div>
                  <div className="space-y-1">
                    <span className={`block font-black tracking-tight ${theme === 'dark' ? 'text-indigo-600' : 'text-slate-800'}`}>Modo Escuro</span>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Redução de Brilho</span>
                  </div>
                  {theme === 'dark' && (
                    <div className="absolute top-6 right-6 text-indigo-600">
                       <CheckCircle2 size={24} />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Language Section */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Globe size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight">
                  Idioma da Interface
                </h2>
              </div>

              <div className="max-w-md space-y-4">
                <div className="relative group">
                   <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                      <Monitor size={18} />
                   </div>
                   <select
                    id="language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full pl-14 pr-10 py-5 bg-slate-50 border border-slate-100 rounded-3xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all appearance-none cursor-pointer shadow-inner"
                  >
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="en-US">English (United States)</option>
                    <option value="es-ES">Español (España)</option>
                  </select>
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">A alteração de idioma será aplicada globalmente.</p>
              </div>
            </div>
          </div>

          {/* Bottom Banner */}
          <div className="p-10 bg-slate-50/50 backdrop-blur-sm border-t border-slate-100">
             <div className="flex items-center gap-4 text-slate-400">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest">Sincronizado com o servidor da 3Corp Cloud</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
