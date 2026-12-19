import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext(null);
const ADMIN_SESSION_KEY = 'aura_bijoux_admin_session';

export function AuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initAuth() {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (active) {
          setAdminUser(session?.user || null);
          setLoading(false);
        }
        return;
      }

      // Demo fallback session when Supabase env vars are not configured yet
      try {
        const stored = localStorage.getItem(ADMIN_SESSION_KEY);
        if (stored && active) setAdminUser(JSON.parse(stored));
      } catch {
        // ignore
      }
      if (active) setLoading(false);
    }

    initAuth();

    if (isSupabaseConfigured && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (active) setAdminUser(session?.user || null);
      });
      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const signIn = async (email, password) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      setAdminUser(data.user);
      return data.user;
    }

    // Graceful preview/demo login when Supabase isn't configured yet
    if (email.trim() && password.trim().length >= 4) {
      const demoUser = { email: email.trim(), role: 'admin', demo: true };
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(demoUser));
      setAdminUser(demoUser);
      return demoUser;
    }
    throw new Error('Veuillez saisir un email valide et un mot de passe (min. 4 caractères).');
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        adminUser,
        isAuthenticated: Boolean(adminUser),
        loading,
        signIn,
        signOut,
        isSupabaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
