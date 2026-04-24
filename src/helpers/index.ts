import Cookies from 'js-cookie';

export const getHeaderAuth = (tokenName: string) => {
  const token = Cookies.get(tokenName);
  if (!token) {
    return null;
  }
  return {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  };
};
export const isPathActive = (pathname: string, href: string): boolean => {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
};
export const formatDate = (date: Date) => new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', // ex: 18/02/2021
  timeStyle: 'medium', // ex: 14:30:00
  timeZone: 'America/Sao_Paulo' // Ajuste de fuso horário [3, 11]
}).format(date);

/** Formata data e hora completas no padrão brasileiro (dd/MM/yyyy HH:mm) */
export const formatDateTime = (date: Date | string | number) => {
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(d);
};

/** Formata apenas hora no padrão brasileiro (HH:mm) */
export const formatTime = (date: Date | string | number) => {
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(d);
};

/** Formata data completa com segundos no padrão brasileiro (dd/MM/yyyy HH:mm:ss) */
export const formatDateTimeFull = (date: Date | string | number) => {
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(d);
};