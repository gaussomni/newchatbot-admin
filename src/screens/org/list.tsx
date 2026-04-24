import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus, Trash2, ArrowRight, LayoutGrid, Layers } from 'lucide-react';
import { getAllOrganizationsService } from '../../services/organizations/get';
import { deleteOrganizationService } from '../../services/organizations/delete';
import { useNavigate } from 'react-router';
import useOrg from '../../hooks/useOrg';

export default function OrganizationsScreen() {
  const navigate = useNavigate();
  const { setOrgData } = useOrg();
  const { data: organizations, isLoading } = useQuery({
    queryFn: getAllOrganizationsService,
    queryKey: ['Organizations'],
  });

  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: deleteOrganizationService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Organizations'] });
    },
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Deseja realmente excluir a organização "${name}"? Todas as campanhas, fluxos e dados vinculados serão removidos permanentemente.`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="min-h-screen p-12 bg-transparent relative overflow-hidden">
      {/* Ambient background decoration */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/30 blur-[120px] rounded-full -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-50/20 blur-[100px] rounded-full -z-10" />

      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-indigo-600/10 text-indigo-600 rounded-xl">
                  <Layers size={24} />
               </div>
               <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Organizações</h1>
            </div>
            <p className="text-slate-500 font-medium ml-1">Gerencie e selecione o ambiente de trabalho desejado.</p>
          </div>
          
          <button
            onClick={() => navigate('/organizations/new')}
            className="premium-gradient text-white px-8 py-4 rounded-2xl shadow-lg shadow-indigo-100/50 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 text-xs font-black uppercase tracking-widest"
          >
            <Plus size={18} />
            Nova Organização
          </button>
        </div>

        {/* Organizations Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-card h-64 animate-pulse bg-slate-100/30" />
            ))
          ) : organizations?.length === 0 ? (
            <div className="col-span-full py-20 text-center space-y-4 glass-card">
              <Building2 size={48} className="mx-auto text-slate-200" />
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Nenhuma organização encontrada</p>
            </div>
          ) : (
            organizations?.map((org, index) => (
              <div
                key={org._id}
                className="glass-card group hover:shadow-2xl hover:shadow-indigo-100/40 transition-all duration-500 animate-in fade-in zoom-in-95"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Card Header Illustration/Avatar */}
                <div className="p-8 pb-4 flex items-start justify-between">
                   <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-white border border-indigo-100/50 flex items-center justify-center text-indigo-600 shadow-sm relative overflow-hidden group-hover:rotate-6 transition-transform">
                      <div className="absolute inset-0 bg-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <Building2 size={32} />
                   </div>
                   
                   <button 
                     onClick={(e) => {
                       e.stopPropagation();
                       handleDelete(org._id, org.name);
                     }}
                     className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all duration-300"
                   >
                      <Trash2 size={18} />
                   </button>
                </div>

                {/* Content */}
                <div className="px-8 space-y-1">
                   <h3 className="text-xl font-black text-slate-800 tracking-tight truncate group-hover:text-indigo-600 transition-colors">
                      {org.name}
                   </h3>
                   <div className="flex items-center gap-2">
                      <LayoutGrid size={12} className="text-slate-300" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Workspace Id: {org._id.slice(-6)}</span>
                   </div>
                </div>

                {/* Card Bottom / Action */}
                <div className="p-8 mt-4 border-t border-slate-50/50">
                  <button
                    onClick={() => {
                      setOrgData(org._id, org.name);
                      navigate(`/bots/${org._id}`);
                    }}
                    className="w-full flex items-center justify-between px-6 py-4 bg-slate-50 hover:bg-indigo-600 text-slate-600 hover:text-white rounded-2xl transition-all duration-300 group/btn shadow-inner border border-slate-100/50"
                  >
                    <span className="text-xs font-black uppercase tracking-widest">Acessar Workspace</span>
                    <ArrowRight size={18} className="translate-x-0 group-hover/btn:translate-x-2 transition-transform" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
