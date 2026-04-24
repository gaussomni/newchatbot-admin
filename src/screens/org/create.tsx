import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Building2, Save } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { createOrganizationService } from '../../services/organizations/create';

export default function CreateOrganizationScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [timezone, setTimezone] = useState('America/Sao_Paulo');

  const mutation = useMutation({
    mutationFn: createOrganizationService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Organizations'] });
      navigate('/organizations');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    mutation.mutate({ name, billingEmail, isActive, timezone });
  };

  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200 p-8 font-sans bg-transparent">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/organizations')}
            className="p-2 hover:bg-gray-200 dark:hover:bg-[#343a40] rounded-full transition-colors text-gray-600 dark:text-gray-400"
            title="Voltar"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-normal text-gray-800 dark:text-gray-200 m-0">Nova Organização</h1>
        </div>

        <div className="bg-white dark:bg-[#343a40] rounded shadow">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-[#4b545c]">
            <h2 className="text-lg font-medium text-gray-800 dark:text-gray-200 m-0 flex items-center gap-2">
              <Building2 size={20} className="text-gray-500" />
              Detalhes da Organização
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Preencha os dados abaixo para cadastrar uma nova organização no sistema.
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
                  className="w-full px-3 py-2 border border-gray-300 dark:border-[#4b545c] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#28a745] focus:border-transparent dark:bg-[#454d55] dark:text-white"
                  placeholder="Ex: 3Corp Tecnologia"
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
                  className="w-full px-3 py-2 border border-gray-300 dark:border-[#4b545c] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#28a745] focus:border-transparent dark:bg-[#454d55] dark:text-white"
                  placeholder="Ex: financeiro@3corp.com.br"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  E-mail responsável por faturas, notificações e comunicação comercial.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#28a745] border-gray-300 rounded focus:ring-[#28a745] dark:bg-[#454d55] dark:border-[#4b545c]"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Organização Ativa
                </label>
              </div>

              <div>
                <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Timezone de Operação
                </label>
                <select
                  id="timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-[#4b545c] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#28a745] focus:border-transparent dark:bg-[#454d55] dark:text-white"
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
                  Utilizado para validar o horário de atendimento dos canais.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-[#4b545c] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/organizations')}
                className="px-4 py-2 border border-gray-300 dark:border-[#4b545c] rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#343a40] hover:bg-gray-50 dark:hover:bg-[#454d55] transition-colors"
                disabled={mutation.isPending}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-[#28a745] hover:bg-[#218838] text-white px-4 py-2 rounded-md shadow-sm text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={mutation.isPending || !name.trim()}
              >
                {mutation.isPending ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {mutation.isPending ? 'Salvando...' : 'Salvar Organização'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
