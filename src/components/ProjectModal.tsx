import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { X } from 'lucide-react';

export const ProjectModal: React.FC = () => {
  const {
    isProjectModalOpen,
    setProjectModalOpen,
    createProject
  } = useAppStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isProjectModalOpen) {
      setName('');
      setDescription('');
      setIsSubmitting(false);
    }
  }, [isProjectModalOpen]);

  if (!isProjectModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await createProject(name.trim(), description.trim() || undefined);
      setProjectModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-40 p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col animate-fade-in">
        
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-sidebar/30">
          <span className="text-sm font-semibold text-foreground">Crear nuevo proyecto</span>
          <button
            onClick={() => setProjectModalOpen(false)}
            className="text-muted hover:text-foreground p-1 rounded hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Nombre */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted tracking-wider uppercase">Nombre del Proyecto</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Rediseño Web 2026"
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
              placeholder="¿De qué trata este proyecto?..."
              rows={3}
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/45 focus:outline-none focus:border-brand/60 resize-none"
            />
          </div>

          {/* Botones */}
          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setProjectModalOpen(false)}
              className="px-4 py-2 bg-transparent border border-border hover:bg-white/5 rounded-lg text-xs text-muted hover:text-foreground transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-4 py-2 bg-brand text-white hover:bg-brand-hover rounded-lg text-xs font-medium transition-all disabled:opacity-55 shadow-[0_0_12px_rgba(94,106,210,0.25)]"
            >
              {isSubmitting ? 'Creando...' : 'Crear Proyecto'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
