import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  Search, 
  Plus, 
  Kanban, 
  ListTodo, 
  LayoutDashboard, 
  Settings, 
  Folder, 
  FileText,
  Sparkles
} from 'lucide-react';

interface CommandItem {
  id: string;
  title: string;
  category: 'Vistas' | 'Proyectos' | 'Acciones' | 'Tareas';
  icon: React.ComponentType<any>;
  action: () => void;
}

export const CommandMenu: React.FC = () => {
  const {
    commandMenuOpen,
    setCommandMenuOpen,
    setActiveView,
    projects,
    setSelectedProjectId,
    setTaskModalOpen,
    setProjectModalOpen,
    setSettingsOpen,
    setChatOpen,
    tasks
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus en el input al abrir
  useEffect(() => {
    if (commandMenuOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandMenuOpen]);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setCommandMenuOpen(false);
      }
    };
    if (commandMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [commandMenuOpen, setCommandMenuOpen]);

  if (!commandMenuOpen) return null;

  // Generar lista de comandos disponibles
  const items: CommandItem[] = [
    // Acciones
    {
      id: 'create_task',
      title: 'Crear nueva tarea...',
      category: 'Acciones',
      icon: Plus,
      action: () => setTaskModalOpen(true),
    },
    {
      id: 'create_project',
      title: 'Crear nuevo proyecto...',
      category: 'Acciones',
      icon: Plus,
      action: () => setProjectModalOpen(true),
    },
    {
      id: 'open_ai',
      title: 'Abrir Asistente de IA (Linear AI)...',
      category: 'Acciones',
      icon: Sparkles,
      action: () => setChatOpen(true),
    },
    {
      id: 'open_settings',
      title: 'Abrir configuración de API Keys...',
      category: 'Acciones',
      icon: Settings,
      action: () => setSettingsOpen(true),
    },
    // Vistas
    {
      id: 'view_dashboard',
      title: 'Ir al Dashboard',
      category: 'Vistas',
      icon: LayoutDashboard,
      action: () => setActiveView('dashboard'),
    },
    {
      id: 'view_kanban',
      title: 'Ir al Tablero Kanban',
      category: 'Vistas',
      icon: Kanban,
      action: () => setActiveView('kanban'),
    },
    {
      id: 'view_list',
      title: 'Ir a la Lista de Tareas',
      category: 'Vistas',
      icon: ListTodo,
      action: () => setActiveView('list'),
    },
    // Proyectos
    ...projects.map(p => ({
      id: `project_${p.id}`,
      title: `Filtrar por proyecto: ${p.name}`,
      category: 'Proyectos' as const,
      icon: Folder,
      action: () => setSelectedProjectId(p.id),
    })),
    // Tareas Recientes (limitar a 5 para no saturar)
    ...tasks.slice(0, 5).map(t => ({
      id: `task_${t.id}`,
      title: `Ver tarea: ${t.title}`,
      category: 'Tareas' as const,
      icon: FileText,
      action: () => {
        const store = useAppStore.getState();
        store.setSelectedTask(t);
      },
    }))
  ];

  // Filtrar ítems en base al input de búsqueda
  const filteredItems = items.filter(item => 
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  // Manejar navegación por teclado dentro del menú
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
        setCommandMenuOpen(false);
      }
    } else if (e.key === 'Escape') {
      setCommandMenuOpen(false);
    }
  };

  // Agrupar ítems filtrados por categoría para renderizado
  const categories = ['Acciones', 'Vistas', 'Proyectos', 'Tareas'] as const;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-[15vh] z-50 p-4">
      <div 
        ref={menuRef}
        className="w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[450px]"
        onKeyDown={handleKeyDown}
      >
        {/* Input de Búsqueda */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-sidebar/30">
          <Search size={18} className="text-muted" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Escribe un comando o busca tareas..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted/50 focus:outline-none"
          />
          <span className="text-[10px] text-muted border border-border px-1.5 py-0.5 rounded font-mono">ESC</span>
        </div>

        {/* Lista de Resultados */}
        <div className="flex-1 overflow-y-auto p-2 space-y-3">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted">
              No se encontraron comandos o tareas que coincidan.
            </div>
          ) : (
            categories.map(cat => {
              const catItems = filteredItems.filter(item => item.category === cat);
              if (catItems.length === 0) return null;

              return (
                <div key={cat} className="space-y-1">
                  <div className="text-[10px] font-semibold text-muted tracking-wider uppercase px-3 py-1">
                    {cat}
                  </div>
                  <div className="space-y-0.5">
                    {catItems.map(item => {
                      // Obtener índice absoluto de este ítem en filteredItems
                      const absoluteIndex = filteredItems.findIndex(i => i.id === item.id);
                      const isSelected = absoluteIndex === selectedIndex;
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            item.action();
                            setCommandMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left text-xs transition-colors ${
                            isSelected 
                              ? 'bg-brand text-white font-medium' 
                              : 'text-muted hover:text-foreground hover:bg-white/5'
                          }`}
                        >
                          <Icon size={14} className={isSelected ? 'text-white' : 'text-brand/70'} />
                          <span className="flex-1 truncate">{item.title}</span>
                          {isSelected && (
                            <span className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded font-mono">
                              Enter
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
