import React from 'react';
import { useAppStore } from '../store/useAppStore';
import type { TaskStatus } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  Calendar, 
  AlertTriangle,
  FileText,
  Hourglass
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { tasks, projects, selectedProjectId, setSelectedTask } = useAppStore();

  // Filtrar tareas por el proyecto seleccionado (si hay uno)
  const projectTasks = selectedProjectId 
    ? tasks.filter(t => t.project_id === selectedProjectId)
    : tasks;

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  // 1. Cálculos de Estadísticas
  const totalTasks = projectTasks.length;
  const completedTasks = projectTasks.filter(t => t.status === 'done').length;

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const totalHours = projectTasks
    .filter(t => t.status !== 'done')
    .reduce((acc, curr) => acc + (curr.estimated_hours || 0), 0);

  // Tareas vencidas (fecha_limite menor a hoy y no completada)
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasks = projectTasks.filter(t => {
    return t.due_date && t.due_date < todayStr && t.status !== 'done';
  });

  // Próximos vencimientos (en los próximos 7 días y no completadas)
  const nextWeekStr = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const upcomingTasks = projectTasks.filter(t => {
    return t.due_date && t.due_date >= todayStr && t.due_date <= nextWeekStr && t.status !== 'done';
  }).sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''));

  const statusConfig: Record<TaskStatus, { label: string; color: string; bg: string }> = {
    backlog: { label: 'Backlog', color: 'text-muted', bg: 'bg-muted/20' },
    todo: { label: 'Por hacer', color: 'text-blue-400', bg: 'bg-blue-500/20' },
    in_progress: { label: 'En progreso', color: 'text-amber-400', bg: 'bg-amber-500/20' },
    done: { label: 'Completadas', color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 animate-fade-in">
      {/* Cabecera del Dashboard */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {selectedProject ? selectedProject.name : 'Panel de Control General'}
        </h1>
        <p className="text-sm text-muted mt-1">
          {selectedProject?.description || 'Resumen e insights de todas tus tareas y proyectos.'}
        </p>
      </div>

      {/* Grid de Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Tareas Totales */}
        <div className="bg-card border border-border rounded-xl p-4 glow-card flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-muted">Tareas Totales</span>
            <div className="text-2xl font-bold mt-1 text-foreground">{totalTasks}</div>
          </div>
          <div className="p-2 bg-brand/10 text-brand rounded-lg">
            <FileText size={20} />
          </div>
        </div>

        {/* Tasa de Completado */}
        <div className="bg-card border border-border rounded-xl p-4 glow-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-muted">Tasa de Completado</span>
            <span className="text-emerald-400 text-xs font-semibold">{completionRate}%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-border h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          </div>
        </div>

        {/* Tiempo Estimado Pendiente */}
        <div className="bg-card border border-border rounded-xl p-4 glow-card flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-muted">Esfuerzo Pendiente</span>
            <div className="text-2xl font-bold mt-1 text-foreground">{totalHours} hrs</div>
          </div>
          <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
            <Hourglass size={20} />
          </div>
        </div>

        {/* Tareas Vencidas */}
        <div className="bg-card border border-border rounded-xl p-4 glow-card flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-muted">Tareas Vencidas</span>
            <div className="text-2xl font-bold mt-1 text-red-400">{overdueTasks.length}</div>
          </div>
          <div className={`p-2 rounded-lg ${overdueTasks.length > 0 ? 'bg-red-500/10 text-red-400' : 'bg-border text-muted'}`}>
            <AlertTriangle size={20} />
          </div>
        </div>
      </div>

      {/* Sección Gráfica y Listados */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Distribución por Estado */}
        <div className="bg-card border border-border rounded-xl p-5 lg:col-span-2 space-y-4">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <span>Distribución de Tareas</span>
          </h3>
          <div className="space-y-4 pt-2">
            {(['backlog', 'todo', 'in_progress', 'done'] as TaskStatus[]).map(status => {
              const count = projectTasks.filter(t => t.status === status).length;
              const percentage = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
              const config = statusConfig[status];

              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-foreground">{config.label}</span>
                    <span className="text-muted">{count} ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-border h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${config.bg.replace('/20', '')}`} 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Resumen de Tareas Overdue */}
        <div className="bg-card border border-border rounded-xl p-5 flex flex-col h-[280px]">
          <h3 className="text-sm font-semibold text-red-400 flex items-center gap-2 mb-3">
            <Clock size={16} />
            <span>Tareas Vencidas</span>
            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full ml-auto">
              {overdueTasks.length}
            </span>
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {overdueTasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted text-xs">
                <CheckCircle2 size={24} className="text-emerald-500/60 mb-2" />
                <span>¡No tienes tareas vencidas!</span>
              </div>
            ) : (
              overdueTasks.map(task => (
                <div 
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className="p-2.5 bg-background border border-border hover:border-red-500/30 rounded-lg cursor-pointer transition-all flex justify-between items-start gap-2"
                >
                  <span className="font-medium text-xs text-foreground line-clamp-1 hover:underline">
                    {task.title}
                  </span>
                  <span className="text-[10px] text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded whitespace-nowrap">
                    {task.due_date}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Próximos Vencimientos */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
          <Calendar size={16} className="text-brand" />
          <span>Próximos Vencimientos (Siguientes 7 días)</span>
          <span className="text-xs bg-brand/20 text-brand px-2 py-0.5 rounded-full ml-auto">
            {upcomingTasks.length}
          </span>
        </h3>

        {upcomingTasks.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-muted text-xs">
            <span>No hay vencimientos programados para esta semana.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingTasks.map(task => (
              <div 
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className="p-3 bg-background border border-border hover:border-brand/40 rounded-lg cursor-pointer transition-all flex flex-col justify-between h-24"
              >
                <span className="font-medium text-xs text-foreground line-clamp-2 hover:underline">
                  {task.title}
                </span>
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-medium ${statusConfig[task.status].bg} ${statusConfig[task.status].color}`}>
                    {statusConfig[task.status].label}
                  </span>
                  <span className="text-[10px] text-muted flex items-center gap-1">
                    <Calendar size={10} />
                    {task.due_date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
