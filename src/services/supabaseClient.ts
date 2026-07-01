import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Retrieve Supabase credentials from env or localStorage
export const getSupabaseCredentials = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const url = envUrl && !envUrl.includes('your-') ? envUrl : (localStorage.getItem('linear_supabase_url') || '');
  const key = envKey && !envKey.includes('your-') ? envKey : (localStorage.getItem('linear_supabase_anon_key') || '');

  return { url, key };
};

export const getGeminiApiKey = () => {
  const envApiKey = import.meta.env.VITE_GEMINI_API_KEY;
  return envApiKey && !envApiKey.includes('your-') ? envApiKey : (localStorage.getItem('linear_gemini_api_key') || '');
};

// Singleton Supabase client
let supabase: SupabaseClient | null = null;
export const getSupabase = () => {
  if (!supabase) {
    const { url, key } = getSupabaseCredentials();
    if (url && key) {
      supabase = createClient(url, key, { auth: { storageKey: 'supabase.auth' } });
    }
  }
  return supabase;
};

// Utility to force recreation (e.g., after credential change)
export const resetSupabase = () => {
  supabase = null;
};
