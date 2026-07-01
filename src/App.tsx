import React, { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { getSupabase } from './services/supabaseClient';
import { useKeyboard } from './hooks/useKeyboard';

// Vistas
import { DashboardView } from './components/DashboardView';
import { KanbanBoard } from './components/KanbanBoard';
import { ListView } from './components/ListView';

// Componentes estructurales
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ChatSidebar } from './components/ChatSidebar';

// Modales y Overlays
import { CommandMenu } from './components/CommandMenu';
import { TaskModal } from './components/TaskModal';
import { TaskDetailPanel } from './components/TaskDetailPanel';
import { ProjectModal } from './components/ProjectModal';
import { SettingsModal } from './components/SettingsModal';
import { AuthScreen } from './components/AuthScreen';

// Iconos
import { Key } from 'lucide-react';

export const App: React.FC = () => {
  const {
    session,
    setSession,
    isConfigured,
    checkConfiguration,
    activeView,
    setSettingsOpen
  } = useAppStore();

  // Registrar atajos de teclado globales
  useKeyboard();

  // 1. Verificar la configuración de credenciales en el inicio
  useEffect(() => {
    checkConfiguration();
  }, [checkConfiguration]);

  // 2. Suscribirse al estado de autenticación de Supabase
  useEffect(() => {
    // Intentar obtener el cliente dinámicamente si se configuró en caliente
    const activeClient = getSupabase();
    if (!activeClient) return;

    // Obtener sesión inicial
    activeClient.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (initialSession) {
        setSession(initialSession);
      }
    });

    // Escuchar cambios de sesión
    const { data: { subscription } } = activeClient.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setSession, isConfigured]); // Escuchar si cambia la configuración para volver a suscribirse

  // Renderizador del contenido principal basado en la vista activa
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'kanban':
        return <KanbanBoard />;
      case 'list':
        return <ListView />;
      default:
        return <DashboardView />;
    }
  };

  // Pantalla de Bienvenida si no está configurada la base de datos ni la IA
  if (!isConfigured && !session) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
        {/* Efectos de fondo */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-brand/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-md space-y-6 z-10 animate-fade-in">
          {/* Logo */}
          <svg className="w-14 h-14 mx-auto text-brand" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
            <path d="M50 20C33.4315 20 20 33.4315 20 50C20 66.5685 33.4315 80 50 80C66.5685 80 80 66.5685 80 50" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <circle cx="50" cy="50" r="12" fill="currentColor" />
          </svg>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">Bienvenido a Linear AI</h1>
            <p className="text-xs text-muted leading-relaxed">
              Para comenzar, necesitas configurar las credenciales de tu proyecto de Supabase (Base de datos y Autenticación) y tu API Key de Google Gemini (Inteligencia Artificial).
            </p>
          </div>

          <button
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand text-white hover:bg-brand-hover rounded-xl text-xs font-semibold transition-all shadow-[0_0_15px_rgba(94,106,210,0.3)]"
          >
            <Key size={14} />
            <span>Configurar Credenciales</span>
          </button>
        </div>

        <SettingsModal />
      </div>
    );
  }

  // Si no hay sesión, mostrar pantalla de Auth (Login/Registro)
  if (!session) {
    return (
      <>
        <AuthScreen />
        <SettingsModal />
      </>
    );
  }

  // Interfaz de Usuario Principal
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Barra de Navegación Lateral */}
      <Sidebar />

      {/* Contenido Principal */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Header />
        
        {/* Contenedor de la Vista Activa */}
        <main className="flex-1 overflow-hidden flex bg-background/20">
          {renderView()}
        </main>
      </div>

      {/* Chat de Inteligencia Artificial (Lateral Deslizable) */}
      <ChatSidebar />

      {/* Modales, Diálogos y Overlays */}
      <CommandMenu />
      <TaskModal />
      <TaskDetailPanel />
      <ProjectModal />
      <SettingsModal />
    </div>
  );
};
