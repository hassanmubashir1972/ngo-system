'use client';

import { useEffect, useState, useCallback } from 'react';

interface UserInfo {
  id: string;
  email: string;
  role?: string;
  companyId: string;
}

const REFRESH_INTERVAL_MS = 11 * 60 * 60 * 1000; // Every 11 hours

export function useSessionRefresher() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/refresh', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        return true;
      }
      // If 401, session is genuinely expired
      if (res.status === 401) {
        setUser(null);
        return false;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    // On mount, try to refresh the session to extend it
    refreshSession().finally(() => setIsLoading(false));

    // Then periodically refresh
    const interval = setInterval(() => {
      refreshSession();
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [refreshSession]);

  return {
    user,
    isLoading,
    isAuthenticated: user !== null,
  };
}
