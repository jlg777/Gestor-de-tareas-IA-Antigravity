import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { TaskStatus, TaskPriority } from '../types';
import { X } from 'lucide-react';

export const TaskModal: React.FC = () => {
  const {
    isTaskModalOpen,
    setTaskModalOpen,
    projects,
    selectedProjectId,
    profiles,
    createTask
  } = useAppStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('none');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inicializar valores por defecto cuando se abre el modal
  useEffect(() => {
    if (isTaskModalOpen) {
      setTitle('');
      setDescription('');
      setProjectId(selectedProjectId || (projects[0]?.id || ''));
      setStatus('todo');
      setPriority('none');
      setAssigneeId('');
      setDueDate('');
      setEstimatedHours('');
      setIsSubmitting(false);
    }
  }, [isTaskModalOpen, selectedProjectId, projects]);

  if (!isTaskModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projectId) return;

    setIsSubmitting(true);
    try {
      await createTask({
        project_id: projectId,
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        assignee_id: assigneeId || null,
        due_date: dueDate || null,
        estimated_hours: estimatedHours ? parseInt(estimatedHours, 10) : null
      });
      setTaskModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-40 p-4">
      <div className="w-full max-w-xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col animate-fade-in">
        
        {/* Cabecera del Modal */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-sidebar/30">
          <span className="text-sm font-semibold text-foreground">Crear nueva tarea</span>
          <button
            onClick={() => setTaskModalOpen(false)}
            className="text-muted hover:text-foreground p-1 rounded hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="p-5 space-y-4 overflow-y-auto max-h-[70vh]">
            
            {/* Proyecto */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Proyecto</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-brand/60"
              >
                <option value="" disabled>Selecciona un proyecto</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Título de la Tareas */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Título de la tarea</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Diseñar flujo de checkout"
                required
                autoFocus
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/45 focus:outline-none focus:border-brand/60"
              />
            </div>

            {/* Descripción */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Descripción</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Añade detalles sobre esta tarea..."
                rows={4}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/45 focus:outline-none focus:border-brand/60 resize-none"
              />
            </div>

            {/* Grid de propiedades secundarias */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Estado */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Estado</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-brand/60"
                >
                  <option value="backlog">Backlog</option>
                  <option value="todo">Por hacer</option>
                  <option value="in_progress">En progreso</option>
                  <option value="done">Completado</option>
                </select>
              </div>

              {/* Prioridad */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Prioridad</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-brand/60"
                >
                  <option value="none">Sin prioridad</option>
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                  <option value="urgent">Urgente</option>
                </select>
              </div>

              {/* Asignado */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Asignado a</label>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-brand/60"
                >
                  <option value="">Sin asignar</option>
                  {profiles.map(p => (
                    <option key={p.id} value={p.id}>{p.full_name || p.email}</option>
                  ))}
                </select>
              </div>

              {/* Fecha Límite */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Fecha límite</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-brand/60"
                />
              </div>

              {/* Estimación de horas */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Horas Estimadas</label>
                <input
                  type="number"
                  min="0"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  placeholder="Ej. 8"
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/45 focus:outline-none focus:border-brand/60"
                />
              </div>
            </div>

          </div>

          {/* Acciones de Footer */}
          <div className="px-5 py-3.5 border-t border-border bg-sidebar/30 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="px-4 py-2 bg-transparent border border-border hover:bg-white/5 rounded-lg text-xs text-muted hover:text-foreground transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="px-4 py-2 bg-brand text-white hover:bg-brand-hover rounded-lg text-xs font-medium transition-all disabled:opacity-55 shadow-[0_0_12px_rgba(94,106,210,0.25)]"
            >
              {isSubmitting ? 'Creando...' : 'Crear Tarea'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
