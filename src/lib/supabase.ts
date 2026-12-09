import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';

// false mientras no exista el archivo .env.local con las claves de Supabase
export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Si falta la configuración usamos valores de relleno para que la app abra igual
// y muestre un aviso en el login, en lugar de quedar en blanco.
export const supabase = createClient(
  supabaseUrl || 'http://localhost:54321',
  supabaseAnonKey || 'missing-anon-key',
);
