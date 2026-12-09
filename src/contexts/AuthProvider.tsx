import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, supabaseConfigured } from '../lib/supabase';
import type { Profile } from '../types';
import { AuthContext } from './authContext';

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (error) console.error('[auth] No se pudo cargar el perfil:', error.message);
  return (data as Profile | null) ?? null;
}

function translateAuthError(message: string): string {
  if (message.includes('Invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (message.includes('Email not confirmed')) return 'Falta confirmar el correo en Supabase.';
  return message;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);

  useEffect(() => {
    if (!supabaseConfigured) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      // Se difiere la consulta para no bloquear el callback de Supabase
      setTimeout(() => {
        fetchProfile(nextUser.id).then((p) => {
          setProfile(p);
          setLoading(false);
        });
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? translateAuthError(error.message) : null };
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  const isDuena = profile?.rol === 'duena';

  return (
    <AuthContext.Provider value={{ user, profile, loading, isDuena, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
