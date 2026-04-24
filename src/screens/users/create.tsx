import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Save, Mail, Lock, User, Shield, UserCheck, UserX } from 'lucide-react';
import { createUserService, getUserByIdService, updateUserService } from '../../services/users';
import { UserRole } from '../../types/user/user';

export default function CreateUserScreen() {
  const { orgId, userId } = useParams<{ orgId: string; userId: string }>();
  const isEdit = !!userId;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.OPERATOR);
  const [isActive, setIsActive] = useState(true);

  // Fetch user data if in edit mode
  const { data: userData, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getUserByIdService(userId!),
    enabled: isEdit,
  });

  // Pre-fill form when data is loaded
  useEffect(() => {
    if (userData) {
      setName(userData.name);
      setEmail(userData.email);
      setRole(userData.role);
      setIsActive(userData.isActive);
    }
  }, [userData]);

  const mutation = useMutation({
    mutationFn: (data: any) => isEdit ? updateUserService(userId!, data) : createUserService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', orgId] });
      queryClient.invalidateQueries({ queryKey: ['user', userId] });
      navigate(`/users/${orgId}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    if (!isEdit && !password) return;

    const payload: any = {
      name,
      email,
      role,
      organizations: orgId ? [orgId] : [],
      isActive
    };

    if (password) {
      payload.password = password;
    }

    mutation.mutate(payload);
  };

  if (isEdit && isLoading) {
    return <div className="p-8 text-center text-slate-500">Carregando dados do usuário...</div>;
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <button
          onClick={() => navigate(`/users/${orgId}`)}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500"
          title="Voltar"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {isEdit ? 'Editar Usuário' : 'Novo Usuário'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {isEdit ? 'Atualize os dados e acessos do membro.' : 'Convide um novo membro para sua organização.'}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-6 text-sans">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <User size={16} className="text-slate-400" />
                Nome Completo
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: João Silva"
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Mail size={16} className="text-slate-400" />
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="joao@exemplo.com"
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Lock size={16} className="text-slate-400" />
                {isEdit ? 'Senha (deixe em branco para manter)' : 'Senha Inicial'}
              </label>
              <input
                type="password"
                required={!isEdit}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={8}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Shield size={16} className="text-slate-400" />
                Função / Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer"
              >
                <option value={UserRole.OPERATOR}>Operador (Chat)</option>
                <option value={UserRole.SUPERVISOR}>Supervisor (Relatórios + Chat)</option>
                <option value={UserRole.ORG_ADMIN}>Admin da Organização (Total)</option>
              </select>
            </div>
          </div>

          {isEdit && (
            <div className="pt-2">
              <label className="flex items-center gap-3 cursor-pointer group w-fit">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-600 dark:bg-slate-900"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    {isActive ? <UserCheck size={16} className="text-emerald-500" /> : <UserX size={16} className="text-slate-400" />}
                    Usuário Ativo
                  </span>
                  <span className="text-xs text-slate-500 font-normal">Define se o usuário poderá realizar login no sistema.</span>
                </div>
              </label>
            </div>
          )}

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={() => navigate(`/users/${orgId}`)}
              className="px-6 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all font-sans"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-8 py-2 rounded-lg shadow-md flex items-center gap-2 transition-all active:scale-95 font-medium font-sans"
            >
              {mutation.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {mutation.isPending ? 'Salvando...' : isEdit ? 'Atualizar Usuário' : 'Salvar Usuário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
