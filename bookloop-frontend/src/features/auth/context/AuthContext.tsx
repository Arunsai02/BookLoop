import { createContext, ReactNode, useEffect, useState, useCallback } from 'react';
import { authApi } from '../services/auth.api';
import { User } from '../types';
import { connectSocket, disconnectSocket } from '../../../lib/socket';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  setSession: (user: User, accessToken: string) => void;
  clearSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setSession = useCallback((newUser: User, accessToken: string) => {
    localStorage.setItem('accessToken', accessToken);
    setUser(newUser);
    connectSocket(accessToken);
  }, []);

  const clearSession = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      localStorage.removeItem('accessToken');
      disconnectSocket();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const currentUser = await authApi.getMe();
        setUser(currentUser);
        connectSocket(token);
      } catch {
        localStorage.removeItem('accessToken');
      } finally {
        setIsLoading(false);
      }
    };
    bootstrap();
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, setSession, clearSession }}>
      {children}
    </AuthContext.Provider>
  );
};
