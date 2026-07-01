import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { Plus, Search, RefreshCw, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    projects,
    selectedProjectId,
    activeView,
    syncData,
    isLoading,
    setTaskModalOpen,
    setCommandMenuOpen,
    setChatOpen,
    chatOpen,
  } = useAppStore();

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const getBreadcrumb = () => {
    const projectPart = selectedProject ? selectedProject.name : 'Todos los proyectos';
    const viewNames = {
      dashboard: 'Dashboard',
      kanban: 'Tablero Kanban',
      list: 'Lista de Tareas',
    };
    return (
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted hover:text-foreground cursor-pointer transition-colors">
          {projectPart}
        </span>
        <span className="text-muted/40">/</span>
        <span className="text-foreground font-medium">{viewNames[activeView]}</span>
      </div>
    );
  };

  return (
    <header className="h-14 border-b border-border bg-background/50 backdrop-blur px-6 flex items-center justify-between select-none shrink-0">
      {/* Ruta / Breadcrumbs */}
      <div className="flex items-center gap-4">
        {getBreadcrumb()}
        {isLoading && (
          <RefreshCw size={14} className="animate-spin text-brand" />
        )}
      </div>

      {/* Acciones de Cabecera */}
      <div className="flex items-center gap-4">
        {/* Barra de búsqueda interactiva */}
        <button
          onClick={() => setCommandMenuOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-card/60 border border-border hover:border-brand/40 text-muted hover:text-foreground text-xs transition-all w-48 text-left"
        >
          <Search size={14} />
          <span className="flex-1">Buscar comandos...</span>
          <span className="text-[10px] bg-border px-1.5 py-0.5 rounded font-mono opacity-80">Ctrl K</span>
        </button>

        {/* Sincronizar manualmente */}
        <button
          onClick={() => syncData()}
          disabled={isLoading}
          className="text-muted hover:text-foreground p-2 rounded-md hover:bg-white/5 transition-colors"
          title="Sincronizar datos"
        >
          <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
        </button>

        {/* Botón Asistente IA rápido (si no está abierto el chat lateral) */}
        {!chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-brand/10 border border-brand/25 text-brand hover:bg-brand/25 text-xs font-medium transition-all"
          >
            <Sparkles size={14} />
            <span>Preguntar a IA</span>
          </button>
        )}

        {/* Botón Nueva Tarea */}
        <button
          onClick={() => setTaskModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-brand text-white hover:bg-brand-hover text-xs font-medium transition-all shadow-[0_0_12px_rgba(94,106,210,0.3)]"
        >
          <Plus size={14} />
          <span>Nueva Tarea</span>
          <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono ml-1">C</span>
        </button>
      </div>
    </header>
  );
};
