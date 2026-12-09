import { createContext } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Profile } from '../types';

export interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isDuena: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);
