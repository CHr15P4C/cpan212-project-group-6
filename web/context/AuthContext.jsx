'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

// Knows who is logged in, for every component that needs it (header, edit buttons).
// The session cookie is httpOnly, so JavaScript can't read it: we have to ask the API.
export function AuthProvider({ children }) {
  // undefined = still asking, null = logged out, otherwise { id, name, email }
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    // For a logged-out visitor the API answers 401. That is expected, not a bug.
    fetch('/api/auth/me')
      .then(async (res) => {
        const body = await res.json();
        if (!cancelled) setUser(res.ok ? body : null);
      })
      .catch(() => {
        // API not running: show the logged-out header.
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}

// In any client component inside AuthProvider: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
