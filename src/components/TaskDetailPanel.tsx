import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { TaskStatus, TaskPriority } from '../types';
import { 
  X, 
  Trash2, 
  Calendar, 
  User, 
  Clock, 
  Folder,
  AlertTriangle
} from 'lucide-react';

export const TaskDetailPanel: React.FC = () => {
  const {
    selectedTask,
    setSelectedTask,
    projects,
    profiles,
    updateTask,
    deleteTask
  } = useAppStore();

  // Estados locales para evitar retardo al escribir
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Sincronizar estados locales cuando cambia la tarea seleccionada
  useEffect(() => {
    if (selectedTask) {
      setTitle(selectedTask.title);
      setDescription(selectedTask.description || '');
    }
  }, [selectedTask]);

  if (!selectedTask) return null;

  const currentProject = projects.find(p => p.id === selectedTask.project_id);

  // Guardado en caliente para texto (al perder el foco / Blur)
  const handleTextBlur = async (field: 'title' | 'description', value: string) => {
    if (field === 'title' && !value.trim()) {
      setTitle(selectedTask.title); // Revertir si está vacío
      return;
    }
    
    if (selectedTask[field] !== value) {
      await updateTask(selectedTask.id, { [field]: value.trim() });
    }
  };

  // Guardado en caliente inmediato para selectores (Change)
  const handleSelectChange = async (field: string, value: any) => {
    let finalValue = value;
    if (value === '') finalValue = null;
    if (field === 'estimated_hours' && value) finalValue = parseInt(value, 10);

    await updateTask(selectedTask.id, { [field]: finalValue });
  };

  const handleDelete = async () => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta tarea permanentemente?')) {
      const success = await deleteTask(selectedTask.id);
      if (success) {
        setSelectedTask(null);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-40 p-4">
      <div className="w-full max-w-3xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col h-[85vh] animate-fade-in">
        
        {/* Cabecera del Panel */}
        <div className="px-6 py-3 border-b border-border flex items-center justify-between bg-sidebar/30 select-none">
          <div className="flex items-center gap-2 text-xs text-muted">
            <Folder size={12} className="text-brand/75" />
            <span className="font-medium">{currentProject?.name || 'Sin proyecto'}</span>
            <span>/</span>
            <span className="font-mono">Detalles de Tarea</span>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Botón Eliminar */}
            <button
              onClick={handleDelete}
              className="text-muted hover:text-red-400 p-1.5 rounded hover:bg-white/5 transition-colors"
              title="Eliminar tarea"
            >
              <Trash2 size={15} />
            </button>
            
            {/* Botón Cerrar */}
            <button
              onClick={() => setSelectedTask(null)}
              className="text-muted hover:text-foreground p-1.5 rounded hover:bg-white/5 transition-colors"
              title="Cerrar (Esc)"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Cuerpo del Editor */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Columna Izquierda: Título y Descripción */}
          <div className="flex-1 p-6 space-y-4 overflow-y-auto flex flex-col">
            {/* Título (Editable sin bordes) */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => handleTextBlur('title', title)}
              placeholder="Título de la tarea"
              className="w-full bg-transparent text-xl font-semibold text-foreground placeholder:text-muted/40 focus:outline-none border-b border-transparent focus:border-border/50 pb-1.5 transition-colors"
            />

            {/* Descripción */}
            <div className="flex-1 flex flex-col space-y-2 pt-2">
              <span className="text-[11px] font-semibold text-muted tracking-wider uppercase select-none">Descripción</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => handleTextBlur('description', description)}
                placeholder="Escribe una descripción detallada..."
                className="w-full flex-1 bg-transparent text-xs text-foreground placeholder:text-muted/40 focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* Columna Derecha (Sidebar): Propiedades de la Tarea */}
          <div className="w-full md:w-64 border-t md:border-t-0 md:border-l border-border bg-sidebar/20 p-6 space-y-5 overflow-y-auto shrink-0 select-none text-xs">
            <span className="text-[11px] font-semibold text-muted tracking-wider uppercase block">Propiedades</span>
            
            {/* Estado */}
            <div className="space-y-1.5">
              <span className="text-muted flex items-center gap-1.5">
                <Clock size={12} /> Estado
              </span>
              <select
                value={selectedTask.status}
                onChange={(e) => handleSelectChange('status', e.target.value as TaskStatus)}
                className="w-full bg-card border border-border rounded-md px-2.5 py-1.5 text-foreground focus:outline-none focus:border-brand/60 cursor-pointer"
              >
                <option value="backlog">Backlog</option>
                <option value="todo">Por hacer</option>
                <option value="in_progress">En progreso</option>
                <option value="done">Completado</option>
              </select>
            </div>

            {/* Prioridad */}
            <div className="space-y-1.5">
              <span className="text-muted flex items-center gap-1.5">
                <AlertTriangle size={12} /> Prioridad
              </span>
              <select
                value={selectedTask.priority}
                onChange={(e) => handleSelectChange('priority', e.target.value as TaskPriority)}
                className="w-full bg-card border border-border rounded-md px-2.5 py-1.5 text-foreground focus:outline-none focus:border-brand/60 cursor-pointer"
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
              <span className="text-muted flex items-center gap-1.5">
                <User size={12} /> Asignado a
              </span>
              <select
                value={selectedTask.assignee_id || ''}
                onChange={(e) => handleSelectChange('assignee_id', e.target.value)}
                className="w-full bg-card border border-border rounded-md px-2.5 py-1.5 text-foreground focus:outline-none focus:border-brand/60 cursor-pointer"
              >
                <option value="">Sin asignar</option>
                {profiles.map(p => (
                  <option key={p.id} value={p.id}>{p.full_name || p.email}</option>
                ))}
              </select>
            </div>

            {/* Fecha Límite */}
            <div className="space-y-1.5">
              <span className="text-muted flex items-center gap-1.5">
                <Calendar size={12} /> Fecha límite
              </span>
              <input
                type="date"
                value={selectedTask.due_date || ''}
                onChange={(e) => handleSelectChange('due_date', e.target.value)}
                className="w-full bg-card border border-border rounded-md px-2.5 py-1.5 text-foreground focus:outline-none focus:border-brand/60 cursor-pointer"
              />
            </div>

            {/* Estimación en horas */}
            <div className="space-y-1.5">
              <span className="text-muted flex items-center gap-1.5">
                <Clock size={12} /> Esfuerzo (Horas)
              </span>
              <input
                type="number"
                min="0"
                value={selectedTask.estimated_hours || ''}
                onChange={(e) => handleSelectChange('estimated_hours', e.target.value)}
                placeholder="Sin estimar"
                className="w-full bg-card border border-border rounded-md px-2.5 py-1.5 text-foreground focus:outline-none focus:border-brand/60"
              />
            </div>

            {/* Metadatos informativos del sistema */}
            <div className="pt-4 border-t border-border/50 text-[10px] text-muted space-y-1">
              <div>Creada: {new Date(selectedTask.created_at).toLocaleString()}</div>
              <div>Actualizada: {new Date(selectedTask.updated_at).toLocaleString()}</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
