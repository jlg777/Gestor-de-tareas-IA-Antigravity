import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getSupabaseCredentials, getGeminiApiKey } from '../services/supabaseClient';
import { X, Key, Database } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setSettingsOpen,
    checkConfiguration,
    syncData,
    session
  } = useAppStore();

  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [showKey] = useState(false);

  // Variables de entorno para saber si están fijas
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const envGeminiKey = import.meta.env.VITE_GEMINI_API_KEY;
  const isUrlFromEnv = envUrl && !envUrl.includes('your-');
  const isKeyFromEnv = envKey && !envKey.includes('your-');
  const isGeminiFromEnv = envGeminiKey && !envGeminiKey.includes('your-');

  useEffect(() => {
    if (isSettingsOpen) {
      const { url, key } = getSupabaseCredentials();
      const gemini = getGeminiApiKey();

      setSupabaseUrl(url);
      setSupabaseAnonKey(key);
      setGeminiApiKey(gemini);
    }
  }, [isSettingsOpen]);

  if (!isSettingsOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Guardar en localStorage si no vienen de variables de entorno
    if (!isUrlFromEnv) localStorage.setItem('linear_supabase_url', supabaseUrl.trim());
    if (!isKeyFromEnv) localStorage.setItem('linear_supabase_anon_key', supabaseAnonKey.trim());
    if (!isGeminiFromEnv) localStorage.setItem('linear_gemini_api_key', geminiApiKey.trim());

    // Actualizar estado de configuración en Zustand
    checkConfiguration();
    
    // Cerrar modal
    setSettingsOpen(false);

    // Intentar sincronizar si ya está logueado
    if (session) {
      setTimeout(() => syncData(), 200);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-40 p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col animate-fade-in">
        
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-sidebar/30">
          <div className="flex items-center gap-2">
            <Key size={16} className="text-brand" />
            <span className="text-sm font-semibold text-foreground">Configuración de API Keys</span>
          </div>
          <button
            onClick={() => setSettingsOpen(false)}
            className="text-muted hover:text-foreground p-1 rounded hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
          <p className="text-muted leading-relaxed mb-2">
            Configura las credenciales necesarias para conectar la base de datos de Supabase y el Asistente de Inteligencia Artificial de Google Gemini.
          </p>

          {/* Supabase URL */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="font-semibold text-muted tracking-wider uppercase flex items-center gap-1">
                <Database size={12} /> Supabase URL
              </label>
              {isUrlFromEnv && <span className="text-[10px] text-brand font-medium">Fijado en .env</span>}
            </div>
            <input
              type="text"
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              disabled={isUrlFromEnv}
              placeholder="https://xxxxxx.supabase.co"
              required
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:border-brand/60 disabled:opacity-55"
            />
          </div>

          {/* Supabase Anon Key */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="font-semibold text-muted tracking-wider uppercase flex items-center gap-1">
                <Database size={12} /> Supabase Anon Key
              </label>
              {isKeyFromEnv && <span className="text-[10px] text-brand font-medium">Fijado en .env</span>}
            </div>
            <input
              type={showKey ? 'text' : 'password'}
              value={supabaseAnonKey}
              onChange={(e) => setSupabaseAnonKey(e.target.value)}
              disabled={isKeyFromEnv}
              placeholder="eyJhbGciOi..."
              required
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:border-brand/60 disabled:opacity-55"
            />
          </div>



          {/* Acciones */}
          <div className="pt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="px-4 py-2 bg-transparent border border-border hover:bg-white/5 rounded-lg text-muted hover:text-foreground transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-brand text-white hover:bg-brand-hover rounded-lg font-medium transition-all shadow-[0_0_12px_rgba(94,106,210,0.25)]"
            >
              Guardar Cambios
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
