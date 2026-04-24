import { createContext, useEffect, useState } from 'react';
import type { TLoginResponse } from '../types/auth/login';
import { UserRole, type TUser } from '../types/user/user';
import { useNavigate } from 'react-router';
import Cookies from 'js-cookie';
import { Outlet } from 'react-router';
import { sessionCheckerService } from '../services/auth/session';

export interface IAuthContext {
  user: TUser | null;
  loadingAuth: boolean;
  closeAuth: () => void;
  setLogin: (userForm: TLoginResponse) => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const defaultState = {
  user: null,
  loadingAuth: true,
  closeAuth: () => { },
  setLogin: () => { },
  hasRole: () => false,
};

export const AuthContext = createContext<IAuthContext>(defaultState);

const AuthProvider = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<TUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    getAuth();
  }, []);

  const setLogin = async (response: TLoginResponse) => {
    const expireToken = new Date();
    expireToken.setTime(expireToken.getTime() + 12 * 60 * 60 * 1000); //12 hours
    Cookies.set('token-http-request', response.accessToken, {
      expires: expireToken,
    });
    Cookies.set(
      'token-http-request-refresh-token',
      response.refreshToken ?? '',
      {
        expires: expireToken,
      },
    );
    localStorage.setItem('user', JSON.stringify(response.user));
    
    // Extração robusta do ID da organização (suporta id e _id)
    const orgId = response.organization?.id || response.organization?._id;

    // Configura o orgId inicial se vier no login para consistência com useOrg
    if (orgId) {
      localStorage.setItem('orgId', orgId);
      window.dispatchEvent(new Event('org-changed'));
    }

    setUser(response.user);

    // Redirecionamento dinâmico baseado na ROLE
    const { role } = response.user;

    if (role === UserRole.SYSTEM_ADMIN) {
      navigate('/organizations');
    } else if (role === UserRole.ORG_ADMIN || role === UserRole.SUPERVISOR) {
      navigate(`/dashboard/${orgId}`);
    } else if (role === UserRole.OPERATOR) {
      navigate(`/inbox/${orgId}`);
    } else {
      navigate('/organizations');
    }
  };

  const getAuth = async () => {
    const storedUser = localStorage.getItem('user');
    const token = Cookies.get('token-http-request');
    if (!token) {
      closeAuth();
      setLoadingAuth(false);
      return;
    }
    if (!storedUser) {
      closeAuth();
      setLoadingAuth(false);
      return;
    }
    try {
      await sessionCheckerService();
      setUser(JSON.parse(storedUser));
    } catch {
      closeAuth();
    } finally {
      setLoadingAuth(false);
    }
  };

  const closeAuth = () => {
    setUser(null);
    Cookies.remove('token-http-request');
    Cookies.remove('token-http-request-refresh-token');
    localStorage.clear();
    navigate('/');
  };

  const hasRole = (...roles: UserRole[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loadingAuth,
        closeAuth,
        setLogin,
        hasRole,
      }}
    >
      <Outlet />
    </AuthContext.Provider>
  );
};

export default AuthProvider;
