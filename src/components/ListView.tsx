import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { Task, TaskStatus, TaskPriority } from '../types';
import { 
  ChevronUp, 
  ChevronDown, 
  AlertOctagon, 
  Minus, 
  MoreHorizontal,
  Calendar,
  User,
  Filter,
  ArrowUpDown,
  Search,
  Folder
} from 'lucide-react';

const statusConfig: Record<TaskStatus, { label: string; color: string }> = {
  backlog: { label: 'Backlog', color: 'bg-muted' },
  todo: { label: 'Por hacer', color: 'bg-blue-500' },
  in_progress: { label: 'En progreso', color: 'bg-amber-500' },
  done: { label: 'Completado', color: 'bg-emerald-500' },
};

const priorities: { id: TaskPriority; label: string }[] = [
  { id: 'none', label: 'Sin prioridad' },
  { id: 'low', label: 'Baja' },
  { id: 'medium', label: 'Media' },
  { id: 'high', label: 'Alta' },
  { id: 'urgent', label: 'Urgente' },
];

export const ListView: React.FC = () => {
  const { 
    tasks, 
    projects, 
    selectedProjectId, 
    setSelectedTask,
    profiles
  } = useAppStore();

  // Estados locales para filtros de la vista
  const [localSearch, setLocalSearch] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<TaskPriority | 'all'>('all');
  const [selectedAssignee, setSelectedAssignee] = useState<string | 'all'>('all');
  const [sortBy, setSortBy] = useState<'due_date' | 'priority' | 'created_at'>('created_at');

  // Filtrar tareas por proyecto seleccionado
  let filteredTasks = selectedProjectId 
    ? tasks.filter(t => t.project_id === selectedProjectId)
    : tasks;

  // Aplicar filtro de búsqueda de texto
  if (localSearch) {
    const searchLower = localSearch.toLowerCase();
    filteredTasks = filteredTasks.filter(
      t => t.title.toLowerCase().includes(searchLower) || 
           t.description?.toLowerCase().includes(searchLower)
    );
  }

  // Aplicar filtro de prioridad
  if (selectedPriority !== 'all') {
    filteredTasks = filteredTasks.filter(t => t.priority === selectedPriority);
  }

  // Aplicar filtro de asignado
  if (selectedAssignee !== 'all') {
    filteredTasks = filteredTasks.filter(t => t.assignee_id === selectedAssignee);
  }

  // Mapeo de valores de prioridad para ordenación
  const priorityWeight = {
    urgent: 4,
    high: 3,
    medium: 2,
    low: 1,
    none: 0,
  };

  // Función de ordenación
  const sortTasks = (a: Task, b: Task) => {
    if (sortBy === 'due_date') {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return a.due_date.localeCompare(b.due_date);
    }
    if (sortBy === 'priority') {
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  };

  const renderPriorityIcon = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return <AlertOctagon size={14} className="text-red-500 shrink-0" />;
      case 'high':
        return <ChevronUp size={14} className="text-orange-400 shrink-0" />;
      case 'medium':
        return <Minus size={14} className="text-yellow-400 shrink-0" />;
      case 'low':
        return <ChevronDown size={14} className="text-blue-400 shrink-0" />;
      default:
        return <MoreHorizontal size={14} className="text-muted shrink-0" />;
    }
  };

  const getProjectName = (projectId: string) => {
    return projects.find(p => p.id === projectId)?.name || 'Sin proyecto';
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full animate-fade-in">
      {/* Barra de Filtros */}
      <div className="px-6 py-3 border-b border-border bg-background/30 flex flex-wrap items-center justify-between gap-3 select-none">
        <div className="flex flex-wrap items-center gap-2">
          {/* Búsqueda */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2 text-muted" size={14} />
            <input
              type="text"
              placeholder="Filtrar tareas..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="bg-card border border-border rounded-md pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted/60 focus:outline-none focus:border-brand/60 w-48 transition-all"
            />
          </div>

          {/* Filtro Prioridad */}
          <div className="flex items-center gap-1 bg-card border border-border rounded-md px-2 py-1">
            <Filter size={12} className="text-muted" />
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as any)}
              className="bg-transparent text-xs text-muted hover:text-foreground focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-card text-foreground">Todas las prioridades</option>
              {priorities.map(p => (
                <option key={p.id} value={p.id} className="bg-card text-foreground">{p.label}</option>
              ))}
            </select>
          </div>

          {/* Filtro Asignado */}
          <div className="flex items-center gap-1 bg-card border border-border rounded-md px-2 py-1">
            <User size={12} className="text-muted" />
            <select
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
              className="bg-transparent text-xs text-muted hover:text-foreground focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-card text-foreground">Todos los asignados</option>
              {profiles.map(p => (
                <option key={p.id} value={p.id} className="bg-card text-foreground">
                  {p.full_name || p.email}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Ordenación */}
        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-muted" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-card border border-border rounded-md px-2.5 py-1.5 text-xs text-muted hover:text-foreground focus:outline-none cursor-pointer"
          >
            <option value="created_at" className="bg-card text-foreground">Fecha creación</option>
            <option value="due_date" className="bg-card text-foreground">Fecha límite</option>
            <option value="priority" className="bg-card text-foreground">Prioridad</option>
          </select>
        </div>
      </div>

      {/* Contenedor de Listas por Estado */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {(['backlog', 'todo', 'in_progress', 'done'] as TaskStatus[]).map(status => {
          const statusTasks = filteredTasks
            .filter(t => t.status === status)
            .sort(sortTasks);

          if (statusTasks.length === 0) return null;

          const config = statusConfig[status];
          const viewLabel = status === 'backlog' ? 'Backlog' :
                            status === 'todo' ? 'Por Hacer' :
                            status === 'in_progress' ? 'En Progreso' : 'Completado';

          return (
            <div key={status} className="space-y-2">
              {/* Encabezado del Grupo */}
              <div className="flex items-center gap-2 px-1 py-0.5 select-none">
                <div className={`w-2 h-2 rounded-full ${config.color}`} />
                <span className="text-xs font-semibold text-foreground tracking-wide uppercase">
                  {viewLabel}
                </span>
                <span className="text-[10px] text-muted font-medium bg-card border border-border px-1.5 py-0.2 rounded-full">
                  {statusTasks.length}
                </span>
              </div>

              {/* Lista de Tareas en formato Tabla */}
              <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden">
                <div className="divide-y divide-border/40">
                  {statusTasks.map(task => {
                    const assignee = profiles.find(p => p.id === task.assignee_id);

                    return (
                      <div
                        key={task.id}
                        onClick={() => setSelectedTask(task)}
                        className="flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] cursor-pointer transition-all group"
                      >
                        {/* Izquierda: Prioridad + Título + Proyecto */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Icono Prioridad */}
                          <div className="p-1 bg-background/80 border border-border/60 rounded">
                            {renderPriorityIcon(task.priority)}
                          </div>
                          
                          {/* Título */}
                          <span className={`text-xs font-medium text-foreground truncate group-hover:text-brand-light transition-colors ${
                            task.status === 'done' ? 'line-through opacity-55' : ''
                          }`}>
                            {task.title}
                          </span>

                          {/* Tag de Proyecto */}
                          <span className="flex items-center gap-1 text-[10px] text-muted bg-border/30 px-2 py-0.5 rounded-full shrink-0">
                            <Folder size={10} className="text-brand/50" />
                            {getProjectName(task.project_id)}
                          </span>
                        </div>

                        {/* Derecha: Fecha límite + Estimación + Asignado */}
                        <div className="flex items-center gap-6 ml-4 shrink-0">
                          {/* Horas Estimadas */}
                          {task.estimated_hours !== null && (
                            <span className="text-[10px] text-muted font-mono bg-border/20 px-2 py-0.5 rounded border border-border/40">
                              {task.estimated_hours}h
                            </span>
                          )}

                          {/* Fecha Límite */}
                          <div className="w-24 flex items-center justify-end gap-1 text-[10px] text-muted">
                            {task.due_date ? (
                              <>
                                <Calendar size={12} className="opacity-70" />
                                <span className={task.due_date < new Date().toISOString().split('T')[0] && task.status !== 'done' ? 'text-red-400 font-medium' : ''}>
                                  {task.due_date}
                                </span>
                              </>
                            ) : (
                              <span className="opacity-20">—</span>
                            )}
                          </div>

                          {/* Asignado */}
                          <div className="w-24 flex items-center justify-end gap-2">
                            {assignee ? (
                              <>
                                <span className="text-[10px] text-muted truncate max-w-[70px]">
                                  {assignee.full_name || assignee.email.split('@')[0]}
                                </span>
                                <div className="w-5 h-5 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-[9px] font-bold text-brand shrink-0">
                                  {assignee.full_name?.[0].toUpperCase() || assignee.email[0].toUpperCase()}
                                </div>
                              </>
                            ) : (
                              <span className="text-[10px] text-muted/30">Sin asignar</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div className="py-20 text-center text-muted text-xs">
            No se encontraron tareas que coincidan con los filtros.
          </div>
        )}
      </div>
    </div>
  );
};
