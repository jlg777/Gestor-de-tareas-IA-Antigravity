import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

export const useKeyboard = () => {
  const store = useAppStore();

  useEffect(() => {
    let lastKey = '';
    let lastKeyTime = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorar si el usuario está escribiendo en un input o textarea
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || 
                      target.tagName === 'TEXTAREA' || 
                      target.isContentEditable;

      // Atajos globales (funcionan incluso dentro de inputs)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        store.setCommandMenuOpen(!store.commandMenuOpen);
        return;
      }

      if (e.key === 'Escape') {
        if (store.commandMenuOpen) {
          store.setCommandMenuOpen(false);
        } else if (store.isTaskModalOpen) {
          store.setTaskModalOpen(false);
        } else if (store.isProjectModalOpen) {
          store.setProjectModalOpen(false);
        } else if (store.isSettingsOpen) {
          store.setSettingsOpen(false);
        } else if (store.selectedTask) {
          store.setSelectedTask(null);
        }
        return;
      }

      // Si está escribiendo en un input, no procesar el resto de atajos
      if (isInput) return;

      const key = e.key.toLowerCase();
      const now = Date.now();

      // Atajos de una sola tecla
      if (key === 'c') {
        e.preventDefault();
        store.setTaskModalOpen(true);
        return;
      }

      if (key === 'q') {
        e.preventDefault();
        store.setChatOpen(!store.chatOpen);
        return;
      }

      // Atajo de secuencia de teclas (ej. "g" luego "d")
      if (lastKey === 'g' && now - lastKeyTime < 1000) {
        if (key === 'd') {
          e.preventDefault();
          store.setActiveView('dashboard');
        } else if (key === 'k') {
          e.preventDefault();
          store.setActiveView('kanban');
        } else if (key === 'l') {
          e.preventDefault();
          store.setActiveView('list');
        }
        lastKey = ''; // Resetear
        return;
      }

      // Guardar última tecla para secuencias
      lastKey = key;
      lastKeyTime = now;
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [store]);
};
