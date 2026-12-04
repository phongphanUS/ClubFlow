import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { requestJson } from './api.js';

const AuthContext = createContext(null);
const storageKey = 'clubflow.session';
export const roleHomes = {
  executive: '/executive',
  applicant: '/applicant',
  interviewer: '/interviewer',
};

function validUser(user) {
  return typeof user?.id === 'string' && typeof user.name === 'string' &&
    typeof user.email === 'string' && Object.hasOwn(roleHomes, user.role);
}

function savedSession() {
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey));
    return typeof value?.token === 'string' && value.token && validUser(value.user) ? value : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(savedSession);
  const currentSession = useRef(session);
  const [verifiedToken, setVerifiedToken] = useState(null);
  const [verificationError, setVerificationError] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const token = session?.token;

  const updateSession = useCallback((next, expired = false) => {
    currentSession.current = next;
    setSession(next);
    setVerifiedToken(next?.token ?? null);
    setVerificationError(null);
    setSessionExpired(expired);
    try {
      if (next) sessionStorage.setItem(storageKey, JSON.stringify(next));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // The current tab remains usable if browser storage is unavailable.
    }
  }, []);

  const authorizedRequest = useCallback(async (path, options) => {
    try {
      return await requestJson(path, { ...options, token });
    } catch (error) {
      if (error.status === 401 && token && currentSession.current?.token === token) updateSession(null, true);
      throw error;
    }
  }, [token, updateSession]);

  useEffect(() => {
    if (!token || token === verifiedToken) return;
    const controller = new AbortController();
    async function restoreSession() {
      try {
        const { user } = await authorizedRequest('/api/auth/me', { signal: controller.signal });
        if (!controller.signal.aborted && currentSession.current?.token === token) {
          updateSession(validUser(user) ? { token, user } : null);
        }
      } catch (error) {
        if (controller.signal.aborted || currentSession.current?.token !== token) return;
        setVerificationError(error.message);
      }
    }
    restoreSession();
    return () => controller.abort();
  }, [token, verifiedToken, attempt, updateSession, authorizedRequest]);

  async function signIn(credentials, signal) {
    const result = await requestJson('/api/auth/login', { method: 'POST', body: credentials, signal });
    if (signal?.aborted) return;
    if (!validUser(result.user) || typeof result.token !== 'string' || !result.token) {
      throw new Error('The server did not return a valid session. Try again.');
    }
    updateSession({ user: result.user, token: result.token });
  }

  function retryVerification() {
    setVerificationError(null);
    setAttempt((value) => value + 1);
  }

  return (
    <AuthContext.Provider value={{
      user: session?.user,
      checking: Boolean(token && token !== verifiedToken && !verificationError),
      verificationError, retryVerification, signIn, sessionExpired,
      signOut: () => updateSession(null),
      authorizedRequest,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
