import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import useAuth from '../hooks/useAuth';
import { io } from 'socket.io-client';

/**
 * NavigationGuard prevents the user from using the browser's "Back" button
 * to leave the authenticated area or go back to login while session is active.
 * It also listens for 'force_logout' events from the server to handle duplicate sessions.
 */
export const NavigationGuard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, closeAuth } = useAuth();

  // 1. NAVIGATION & HISTORY GUARD
  // Established only once or when auth state changes - NOT on every pathname change.
  useEffect(() => {
    if (!user) return;

    // Push a dummy state only once to capture the "Back" action
    if (window.history.state !== 'guard') {
      window.history.pushState('guard', '', window.location.href);
    }

    const handlePopState = (event: PopStateEvent) => {
      // If the user clicks "Back", we stay on the current URL by pushing the guard state back
      window.history.pushState('guard', '', window.location.href);
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ''; 
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user]);

  // 2. DUPLICATE SESSION MONITORING (SOCKET)
  // Stable connection that persists through page transitions.
  useEffect(() => {
    if (!user) return;

    const chatApiUrl = import.meta.env.PUBLIC_CHAT_API || 'http://localhost:5002';
    const monitorSocket = io(`${chatApiUrl}/livechat`, {
      transports: ['websocket'],
    });

    monitorSocket.on('connect', () => {
      monitorSocket.emit('authenticate', { userId: user.id || (user as any)._id });
    });

    monitorSocket.on('force_logout', (data: { reason: string, message: string }) => {
      alert(data.message || 'Sessão encerrada em outra aba.');
      closeAuth();
    });

    return () => {
      monitorSocket.disconnect();
    };
  }, [user, closeAuth]);

  return null; // This component doesn't render anything UI-wise
};
