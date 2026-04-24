import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Save, Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { getOrganizationByIdService } from '../../services/organizations/get';
import { updateOrganizationService } from '../../services/organizations/update';

export default function OrganizationSettingsScreen() {
  const { orgId } = useParams<{ orgId: string }>();
  const queryClient = useQueryClient();
  
  const [name, setName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [timezone, setTimezone] = useState('America/Sao_Paulo');

  const { data: organization, isLoading } = useQuery({
    queryKey: ['Organization', orgId],
    queryFn: () => getOrganizationByIdService(orgId!),
    enabled: !!orgId,
  });

  useEffect(() => {
    if (organization) {
      setName(organization.name);
      setBillingEmail(organization.billingEmail || '');
      setIsActive(organization.isActive);
      setTimezone(organization.timezone || 'America/Sao_Paulo');
    }
  }, [organization]);

  const mutation = useMutation({
    mutationFn: (data: any) => updateOrganizationService(orgId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Organization', orgId] });
      queryClient.invalidateQueries({ queryKey: ['Organizations'] });
      alert('Configurações salvas com sucesso!');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    mutation.mutate({ name, billingEmail, isActive, timezone });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007bff]"></div>
      </div>
    );
  }

  return (
    <div className="text-slate-800 dark:text-slate-200 p-8 font-sans bg-transparent">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-2xl font-normal text-gray-800 dark:text-gray-200 m-0">Configurações da Organização</h1>
        </div>

        <div className="bg-white dark:bg-[#343a40] rounded shadow">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-[#4b545c]">
            <h2 className="text-lg font-medium text-gray-800 dark:text-gray-200 m-0 flex items-center gap-2">
              <Building2 size={20} className="text-gray-500" />
              Detalhes da Organização
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Gerencie as informações principais e o fuso horário de operação.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nome da Organização <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-[#4b545c] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#007bff] focus:border-transparent dark:bg-[#454d55] dark:text-white"
                  required
                />
              </div>

              <div>
                <label htmlFor="billingEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  E-mail de Cobrança
                </label>
                <input
                  type="email"
                  id="billingEmail"
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-[#4b545c] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#007bff] focus:border-transparent dark:bg-[#454d55] dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#007bff] border-gray-300 rounded focus:ring-[#007bff] dark:bg-[#454d55] dark:border-[#4b545c]"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Organização Ativa
                </label>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-[#4b545c]">
                <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
                  <Globe size={16} className="text-gray-400" />
                  Timezone de Operação
                </label>
                <select
                  id="timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-[#4b545c] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#007bff] focus:border-transparent dark:bg-[#454d55] dark:text-white"
                >
                  <option value="America/Sao_Paulo">Brasília (GMT-3)</option>
                  <option value="America/Manaus">Manaus (GMT-4)</option>
                  <option value="America/Porto_Velho">Porto Velho (GMT-4)</option>
                  <option value="America/Rio_Branco">Rio Branco (GMT-5)</option>
                  <option value="UTC">UTC (Universal Time)</option>
                  <option value="America/New_York">New York (GMT-5)</option>
                  <option value="Europe/London">London (GMT+0)</option>
                </select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Este fuso-horário será utilizado para validar o **Horário de Atendimento** de todos os canais desta organização.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-[#4b545c] flex justify-end">
              <button
                type="submit"
                className="bg-[#007bff] hover:bg-[#0069d9] text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={mutation.isPending || !name.trim()}
              >
                {mutation.isPending ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {mutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
