import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getSupabase } from '../services/supabaseClient';
import { Loader2, ArrowRight } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const supabase = getSupabase();
  const { setSession, isConfigured, setSettingsOpen } = useAppStore();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Si no está configurada la base de datos, advertir
    if (!supabase) {
      setError('La base de datos no está configurada. Por favor, haz clic en el botón de Configuración arriba a la derecha para ingresar tus claves de Supabase.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        // Registrar usuario en Supabase Auth
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (signUpError) throw signUpError;
        
        if (data?.session) {
          await setSession(data.session);
        } else {
          setError('Registro exitoso. Revisa tu correo electrónico para confirmar la cuenta antes de iniciar sesión (o puedes desactivar la confirmación de correo en la consola de Supabase para entrar de inmediato).');
        }
      } else {
        // Iniciar sesión
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        
        if (data?.session) {
          await setSession(data.session);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Luces de fondo decorativas */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Botón de configuración si no está configurada la app */}
      {!isConfigured && (
        <div className="absolute top-4 right-4">
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-medium transition-all"
          >
            <span>Configurar Base de Datos</span>
          </button>
        </div>
      )}

      {/* Contenedor de Auth */}
      <div className="w-full max-w-sm space-y-6 z-10 animate-fade-in">
        
        {/* Branding */}
        <div className="text-center space-y-2">
          {/* Logo SVG Premium */}
          <svg className="w-10 h-10 mx-auto text-brand" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" className="animate-spin" style={{ animationDuration: '30s' }} />
            <path d="M50 20C33.4315 20 20 33.4315 20 50C20 66.5685 33.4315 80 50 80C66.5685 80 80 66.5685 80 50" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <circle cx="50" cy="50" r="12" fill="currentColor" />
          </svg>
          <h2 className="text-lg font-semibold tracking-tight text-foreground mt-4">
            {isSignUp ? 'Crea tu cuenta en Linear' : 'Inicia sesión en Linear'}
          </h2>
          <p className="text-xs text-muted">
            Gestiona tus proyectos y tareas con el poder de la IA
          </p>
        </div>

        {/* Tarjeta Glassmorphic */}
        <div className="bg-card/70 border border-border/80 rounded-2xl p-6 shadow-2xl glass glow-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Campo Nombre Completo (solo registro) */}
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-muted tracking-wider uppercase">Nombre Completo</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Juan Pérez"
                  required
                  className="w-full bg-background/50 border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/40 focus:outline-none focus:border-brand/60"
                />
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-muted tracking-wider uppercase">Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@ejemplo.com"
                required
                className="w-full bg-background/50 border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/40 focus:outline-none focus:border-brand/60"
              />
            </div>

            {/* Contraseña */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-muted tracking-wider uppercase">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full bg-background/50 border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/40 focus:outline-none focus:border-brand/60"
              />
            </div>

            {/* Mostrar errores */}
            {error && (
              <div className="text-[11px] bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg leading-relaxed">
                {error}
              </div>
            )}

            {/* Botón Principal */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-brand text-white hover:bg-brand-hover rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-[0_0_15px_rgba(94,106,210,0.3)] disabled:opacity-55"
            >
              {loading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <>
                  <span>{isSignUp ? 'Registrarse' : 'Iniciar Sesión'}</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          {/* Toggle Modo */}
          <div className="mt-5 text-center text-xs">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
              }}
              className="text-muted hover:text-brand transition-colors"
            >
              {isSignUp 
                ? '¿Ya tienes una cuenta? Inicia sesión' 
                : '¿No tienes cuenta? Regístrate gratis'}
            </button>
          </div>

        </div>

        {/* Advertencia de Credenciales Locales */}
        {!isConfigured && (
          <div className="text-center text-[10px] text-amber-500/80 bg-amber-500/5 border border-amber-500/15 p-3 rounded-lg max-w-xs mx-auto leading-relaxed">
            ⚠️ La aplicación requiere configurar Supabase para el login. Por favor haz clic en "Configurar Base de Datos" arriba e ingresa tus credenciales.
          </div>
        )}

      </div>
    </div>
  );
};
