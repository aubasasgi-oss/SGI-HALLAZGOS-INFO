const STORAGE_KEY = 'sgi_auth_session';

export const getStoredSession = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setStoredSession = (session) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

export const clearStoredSession = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getAuthToken = () => {
  const session = getStoredSession();
  return session?.token || '';
};

export const getCurrentUser = () => {
  const session = getStoredSession();
  return session?.user || null;
};
