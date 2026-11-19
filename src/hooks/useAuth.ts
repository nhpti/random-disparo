import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import { getMe } from '../services/api';
import type { UserRole } from '../types';

export function useAuth() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setAuthLoading(false);
      if (s) {
        getMe(s.access_token)
          .then((me) => setUserRole(me.role))
          .catch(() => setUserRole('admin'));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s) {
        getMe(s.access_token)
          .then((me) => setUserRole(me.role))
          .catch(() => setUserRole('admin'));
      } else {
        setUserRole(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setUserRole(null);
    queryClient.clear();
  };

  return {
    session,
    authLoading,
    userRole,
    accessToken: session?.access_token || '',
    canEdit: userRole === 'admin' || userRole === 'operador',
    isAdmin: userRole === 'admin',
    logout,
  };
}
