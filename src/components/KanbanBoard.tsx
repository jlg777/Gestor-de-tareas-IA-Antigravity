import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { TaskStatus, TaskPriority } from '../types';
import { 
  Plus, 
  MoreHorizontal, 
  ChevronUp, 
  ChevronDown, 
  AlertOctagon, 
  Minus,
  Calendar,
  User
} from 'lucide-react';

const columns: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'backlog', title: 'Backlog', color: 'border-t-muted/60' },
  { id: 'todo', title: 'Por hacer', color: 'border-t-blue-500/60' },
  { id: 'in_progress', title: 'En progreso', color: 'border-t-amber-500/60' },
  { id: 'done', title: 'Completado', color: 'border-t-emerald-500/60' },
];

export const KanbanBoard: React.FC = () => {
  const { 
    tasks, 
    selectedProjectId, 
    updateTask, 
    setSelectedTask, 
    setTaskModalOpen,
    profiles
  } = useAppStore();

  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [activeDropColumn, setActiveDropColumn] = useState<TaskStatus | null>(null);

  // Filtrar tareas por proyecto seleccionado
  const projectTasks = selectedProjectId 
    ? tasks.filter(t => t.project_id === selectedProjectId)
    : tasks;

  // Manejadores de arrastre nativo (HTML5 Drag and Drop)
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    setActiveDragId(taskId);
  };

  const handleDragEnd = () => {
    setActiveDragId(null);
    setActiveDropColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (activeDropColumn !== status) {
      setActiveDropColumn(status);
    }
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      // Buscar la tarea local y verificar si cambió de columna
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== targetStatus) {
        await updateTask(taskId, { status: targetStatus });
      }
    }
    handleDragEnd();
  };

  // Renderizador de iconos de prioridad
  const renderPriorityIcon = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return <span title="Urgente"><AlertOctagon size={14} className="text-red-500" /></span>;
      case 'high':
        return <span title="Alta"><ChevronUp size={14} className="text-orange-400" /></span>;
      case 'medium':
        return <span title="Media"><Minus size={14} className="text-yellow-400" /></span>;
      case 'low':
        return <span title="Baja"><ChevronDown size={14} className="text-blue-400" /></span>;
      default:
        return <span title="Sin prioridad"><MoreHorizontal size={14} className="text-muted" /></span>;
    }
  };

  return (
    <div className="flex-1 flex gap-4 p-6 overflow-x-auto select-none items-start h-full animate-fade-in">
      {columns.map((col) => {
        const columnTasks = projectTasks.filter(t => t.status === col.id);
        const isTarget = activeDropColumn === col.id;

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={() => setActiveDropColumn(null)}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`w-72 flex flex-col shrink-0 max-h-full rounded-xl bg-card/40 border border-border/50 p-3 transition-all duration-200 ${
              isTarget ? 'bg-brand/5 border-brand/40 shadow-[0_0_15px_rgba(94,106,210,0.05)]' : ''
            }`}
          >
            {/* Cabecera de Columna */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  col.id === 'backlog' ? 'bg-muted' :
                  col.id === 'todo' ? 'bg-blue-500' :
                  col.id === 'in_progress' ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
                <span className="font-semibold text-sm text-foreground">{col.title}</span>
                <span className="text-xs text-muted font-medium bg-border/40 px-1.5 py-0.5 rounded">
                  {columnTasks.length}
                </span>
              </div>

              {/* Botón rápido para añadir tarea en este estado */}
              {selectedProjectId && (
                <button
                  onClick={() => {
                    setTaskModalOpen(true);
                    // Podríamos setear el estado por defecto del modal
                  }}
                  className="text-muted hover:text-foreground p-1 rounded hover:bg-white/5 transition-colors"
                >
                  <Plus size={14} />
                </button>
              )}
            </div>

            {/* Listado de Tarjetas */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[400px]">
              {columnTasks.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted/60 border border-dashed border-border/30 rounded-lg">
                  Arrastra tareas aquí
                </div>
              ) : (
                columnTasks.map((task) => {
                  const assignee = profiles.find(p => p.id === task.assignee_id);
                  const isDragging = activeDragId === task.id;

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => setSelectedTask(task)}
                      className={`p-3 bg-card border border-border hover:border-brand/40 rounded-lg cursor-grab active:cursor-grabbing transition-all duration-150 relative ${
                        isDragging ? 'opacity-30 border-dashed border-brand/50' : 'glow-card shadow-sm'
                      }`}
                    >
                      {/* Título de la Tarea */}
                      <h4 className="text-xs font-medium text-foreground line-clamp-2 leading-relaxed mb-3">
                        {task.title}
                      </h4>

                      {/* Metadatos (Prioridad, Vencimiento, Asignado) */}
                      <div className="flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-2">
                          {/* Prioridad */}
                          <div className="bg-background border border-border p-1 rounded-md">
                            {renderPriorityIcon(task.priority)}
                          </div>

                          {/* Fecha Límite */}
                          {task.due_date && (
                            <div className="flex items-center gap-1 bg-background border border-border px-1.5 py-0.5 rounded-md text-muted">
                              <Calendar size={10} />
                              <span>{task.due_date.substring(5)}</span>
                            </div>
                          )}

                          {/* Estimación */}
                          {task.estimated_hours !== null && (
                            <div className="bg-background border border-border px-1.5 py-0.5 rounded-md text-muted">
                              {task.estimated_hours}h
                            </div>
                          )}
                        </div>

                        {/* Asignado */}
                        <div className="flex items-center">
                          {assignee ? (
                            <div 
                              className="w-5 h-5 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-[9px] font-bold text-brand"
                              title={assignee.full_name || assignee.email}
                            >
                              {assignee.full_name?.[0].toUpperCase() || assignee.email[0].toUpperCase()}
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-background border border-border flex items-center justify-center text-muted/60">
                              <User size={10} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
