import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import useAuth from '../../hooks/useAuth';
import { UserRole } from '../../types/user/user';

interface RequireRoleProps {
  children: ReactNode;
  roles: UserRole[];
  fallback?: ReactNode;
  redirectTo?: string;
}

export function RequireRole({ children, roles, fallback, redirectTo }: RequireRoleProps) {
  const { hasRole, user, loadingAuth } = useAuth();

  if (loadingAuth) {
    return null; // Ou um spinner de carregamento
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!hasRole(...roles)) {
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }
    return fallback || (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center p-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Acesso Negado</h1>
        <p className="text-slate-600 dark:text-slate-400">Você não tem permissão para acessar esta funcionalidade.</p>
      </div>
    );
  }

  return <>{children}</>;
}
