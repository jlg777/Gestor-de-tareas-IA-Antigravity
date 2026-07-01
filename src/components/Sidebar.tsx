import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  LayoutDashboard, 
  Kanban, 
  ListTodo, 
  Plus, 
  Settings, 
  LogOut, 
  Sparkles,
  FolderOpen
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    profile,
    projects,
    activeView,
    selectedProjectId,
    chatOpen,
    setActiveView,
    setSelectedProjectId,
    setProjectModalOpen,
    setSettingsOpen,
    setChatOpen,
    signOut,
  } = useAppStore();

  const navigation = [
    { name: 'Dashboard', view: 'dashboard' as const, icon: LayoutDashboard, shortcut: 'G D' },
    { name: 'Kanban', view: 'kanban' as const, icon: Kanban, shortcut: 'G K' },
    { name: 'Lista', view: 'list' as const, icon: ListTodo, shortcut: 'G L' },
  ];

  return (
    <aside className="w-60 bg-sidebar border-r border-border flex flex-col h-full select-none shrink-0 text-sm">
      {/* Perfil del Usuario */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-8 h-8 rounded-full bg-brand/20 border border-brand/40 flex items-center justify-center text-brand font-bold shrink-0">
            {profile?.email?.[0].toUpperCase() || 'U'}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="font-medium truncate text-foreground">
              {profile?.full_name || 'Miembro Linear'}
            </span>
            <span className="text-xs text-muted truncate">
              {profile?.email}
            </span>
          </div>
        </div>
        <button 
          onClick={() => signOut()}
          className="text-muted hover:text-red-400 transition-colors p-1 rounded hover:bg-white/5"
          title="Cerrar sesión"
        >
          <LogOut size={16} />
        </button>
      </div>

      {/* Botón Asistente IA */}
      <div className="px-3 pt-4">
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border transition-all duration-200 ${
            chatOpen
              ? 'bg-brand/15 border-brand/50 text-brand shadow-[0_0_12px_rgba(94,106,210,0.15)]'
              : 'bg-card border-border text-foreground hover:border-brand/40'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles size={16} className={chatOpen ? 'text-brand' : 'text-brand/80'} />
            <span className="font-medium">Linear AI</span>
          </div>
          <span className="text-[10px] bg-border px-1.5 py-0.5 rounded text-muted font-mono">Q</span>
        </button>
      </div>

      {/* Navegación de Vistas */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <div className="text-[11px] font-semibold text-muted tracking-wider uppercase px-3 mb-2">
          Vistas
        </div>
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => setActiveView(item.view)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors ${
                isActive
                  ? 'bg-accent text-foreground font-medium border-l-2 border-brand'
                  : 'text-muted hover:text-foreground hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon size={16} />
                <span>{item.name}</span>
              </div>
              <span className="text-[10px] text-muted font-mono opacity-60">{item.shortcut}</span>
            </button>
          );
        })}

        {/* Proyectos */}
        <div className="pt-6">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-[11px] font-semibold text-muted tracking-wider uppercase">
              Proyectos
            </span>
            <button
              onClick={() => setProjectModalOpen(true)}
              className="text-muted hover:text-foreground hover:bg-white/5 p-0.5 rounded transition-colors"
              title="Nuevo Proyecto"
            >
              <Plus size={14} />
            </button>
          </div>
          
          <div className="space-y-0.5 max-h-[250px] overflow-y-auto pr-1">
            <button
              onClick={() => setSelectedProjectId(null)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-left transition-colors ${
                selectedProjectId === null
                  ? 'bg-accent text-foreground font-medium'
                  : 'text-muted hover:text-foreground hover:bg-white/5'
              }`}
            >
              <FolderOpen size={16} />
              <span>Todos los proyectos</span>
            </button>

            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => setSelectedProjectId(project.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-left transition-colors ${
                  selectedProjectId === project.id
                    ? 'bg-accent text-foreground font-medium'
                    : 'text-muted hover:text-foreground hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand/60 shrink-0" />
                  <span className="truncate">{project.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Footer Ajustes */}
      <div className="p-3 border-t border-border bg-sidebar/80">
        <button
          onClick={() => setSettingsOpen(true)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-muted hover:text-foreground hover:bg-white/5 transition-colors"
        >
          <Settings size={16} />
          <span>Configuración</span>
        </button>
      </div>
    </aside>
  );
};
