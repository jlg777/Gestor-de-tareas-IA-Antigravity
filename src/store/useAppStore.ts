import { create } from 'zustand';
import { getSupabase, getSupabaseCredentials, getGeminiApiKey } from '../services/supabaseClient';
import type { Project, Task, Profile, ChatMessage, TaskStatus, TaskPriority } from '../types';

interface AppState {
  // Auth & Config
  session: any | null;
  profile: Profile | null;
  isConfigured: boolean;
  isLoading: boolean;
  error: string | null;

  // Data
  projects: Project[];
  tasks: Task[];
  profiles: Profile[]; // Members

  // UI State
  activeView: 'dashboard' | 'kanban' | 'list';
  selectedProjectId: string | null;
  searchQuery: string;
  filters: {
    status: TaskStatus[] | null;
    priority: TaskPriority[] | null;
    assigneeId: string | null;
  };
  commandMenuOpen: boolean;
  chatOpen: boolean;
  selectedTask: Task | null;
  isTaskModalOpen: boolean;
  isProjectModalOpen: boolean;
  isSettingsOpen: boolean;

  // Chat State
  chatMessages: ChatMessage[];
  isAiResponding: boolean;

  // Actions
  checkConfiguration: () => void;
  setSession: (session: any) => Promise<void>;
  signOut: () => Promise<void>;
  syncData: () => Promise<void>;
  
  // Project CRUD
  createProject: (name: string, description?: string) => Promise<Project | null>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<Project | null>;
  deleteProject: (id: string) => Promise<boolean>;

  // Task CRUD
  createTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => Promise<Task | null>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<Task | null>;
  deleteTask: (id: string) => Promise<boolean>;

  // UI Actions
  setActiveView: (view: 'dashboard' | 'kanban' | 'list') => void;
  setSelectedProjectId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<AppState['filters']>) => void;
  resetFilters: () => void;
  setCommandMenuOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setSelectedTask: (task: Task | null) => void;
  setTaskModalOpen: (open: boolean) => void;
  setProjectModalOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;

  // Chat Actions
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  setAiResponding: (responding: boolean) => void;
  updateLastMessageToolCalls: (toolCalls: any[]) => void;
  clearChat: () => void;
}

const getActiveClient = () => {
  return getSupabase();
};

export const useAppStore = create<AppState>((set, get) => ({
  // Auth & Config
  session: null,
  profile: null,
  isConfigured: false,
  isLoading: false,
  error: null,

  // Data
  projects: [],
  tasks: [],
  profiles: [],

  // UI State
  activeView: 'dashboard',
  selectedProjectId: null,
  searchQuery: '',
  filters: {
    status: null,
    priority: null,
    assigneeId: null,
  },
  commandMenuOpen: false,
  chatOpen: false,
  selectedTask: null,
  isTaskModalOpen: false,
  isProjectModalOpen: false,
  isSettingsOpen: false,

  // Chat State
  chatMessages: [],
  isAiResponding: false,

  // Check if credentials are set up
  checkConfiguration: () => {
    const { url, key } = getSupabaseCredentials();
    const geminiKey = getGeminiApiKey();
    set({ isConfigured: !!(url && key && geminiKey) });
  },

  // Set session and fetch profile
  setSession: async (session) => {
    set({ session, isLoading: true });
    const client = getActiveClient();
    
    if (session && client) {
      try {
        const { data: existingProfile, error: profileError } = await client
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        if (profileError && profileError.code !== 'PGRST116') {
          throw profileError;
        }

        let profileData = existingProfile;

        if (!profileData) {
          const { data: upsertedProfile, error: upsertError } = await client
            .from('profiles')
            .upsert({
              id: session.user.id,
              email: session.user.email ?? '',
              full_name: session.user.user_metadata?.full_name ?? session.user.user_metadata?.name ?? null,
              avatar_url: session.user.user_metadata?.avatar_url ?? null,
            }, { onConflict: 'id' })
            .select()
            .single();

          if (upsertError) throw upsertError;
          profileData = upsertedProfile;
        }

        set({ profile: profileData || null, isLoading: false });
        await get().syncData();
      } catch (err: any) {
        console.error('Error fetching profile:', err.message);
        set({ isLoading: false });
      }
    } else {
      set({ profile: null, projects: [], tasks: [], profiles: [], isLoading: false });
    }
  },

  signOut: async () => {
    const client = getActiveClient();
    if (client) {
      await client.auth.signOut();
    }
    set({ session: null, profile: null, projects: [], tasks: [], profiles: [] });
  },

  // Sync data from Supabase
  syncData: async () => {
    const client = getActiveClient();
    if (!client || !get().session) return;

    set({ isLoading: true, error: null });
    try {
      // 1. Fetch profiles (members)
      const { data: profiles, error: pErr } = await client
        .from('profiles')
        .select('*');
      if (pErr) throw pErr;

      // 2. Fetch projects
      const { data: projects, error: prErr } = await client
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (prErr) throw prErr;

      // 3. Fetch tasks
      const { data: tasks, error: tErr } = await client
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });
      if (tErr) throw tErr;

      set({
        profiles: profiles || [],
        projects: projects || [],
        tasks: tasks || [],
        isLoading: false,
      });

      // Si no hay proyecto seleccionado, seleccionar el primero
      if (projects && projects.length > 0 && !get().selectedProjectId) {
        set({ selectedProjectId: projects[0].id });
      }
    } catch (err: any) {
      console.error('Error syncing data:', err.message);
      set({ error: err.message, isLoading: false });
    }
  },

  // Projects CRUD
  createProject: async (name, description = '') => {
    const client = getActiveClient();
    if (!client) return null;
    const session = get().session;
    const userId = session?.user?.id;
    try {
      const { data, error } = await client
        .from('projects')
        .insert([{ name, description, user_id: userId }])
        .select()
        .single();
      if (error) throw error;

      set((state) => ({
        projects: [data, ...state.projects],
        selectedProjectId: state.selectedProjectId || data.id,
      }));

      return data;
    } catch (err: any) {
      console.error('Error creating project:', err.message);
      return null;
    }
  },

  updateProject: async (id, updates) => {
    const client = getActiveClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        projects: state.projects.map((p) => (p.id === id ? data : p)),
      }));

      return data;
    } catch (err: any) {
      console.error('Error updating project:', err.message);
      return null;
    }
  },

  deleteProject: async (id) => {
    const client = getActiveClient();
    if (!client) return false;

    try {
      const { error } = await client.from('projects').delete().eq('id', id);
      if (error) throw error;

      set((state) => {
        const nextProjects = state.projects.filter((p) => p.id !== id);
        return {
          projects: nextProjects,
          selectedProjectId: state.selectedProjectId === id 
            ? (nextProjects[0]?.id || null) 
            : state.selectedProjectId,
          tasks: state.tasks.filter((t) => t.project_id !== id),
        };
      });

      return true;
    } catch (err: any) {
      console.error('Error deleting project:', err.message);
      return false;
    }
  },

  // Tasks CRUD
  createTask: async (taskData) => {
    const client = getActiveClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('tasks')
        .insert([taskData])
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        tasks: [data, ...state.tasks],
      }));

      return data;
    } catch (err: any) {
      console.error('Error creating task:', err.message);
      return null;
    }
  },

  updateTask: async (id, updates) => {
    const client = getActiveClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? data : t)),
        selectedTask: state.selectedTask?.id === id ? data : state.selectedTask,
      }));

      return data;
    } catch (err: any) {
      console.error('Error updating task:', err.message);
      return null;
    }
  },

  deleteTask: async (id) => {
    const client = getActiveClient();
    if (!client) return false;

    try {
      const { error } = await client.from('tasks').delete().eq('id', id);
      if (error) throw error;

      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
        selectedTask: state.selectedTask?.id === id ? null : state.selectedTask,
      }));

      return true;
    } catch (err: any) {
      console.error('Error deleting task:', err.message);
      return false;
    }
  },

  // UI Actions
  setActiveView: (view) => set({ activeView: view }),
  setSelectedProjectId: (id) => set({ selectedProjectId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilters: (newFilters) => set((state) => ({ filters: { ...state.filters, ...newFilters } })),
  resetFilters: () => set({ filters: { status: null, priority: null, assigneeId: null } }),
  setCommandMenuOpen: (open) => set({ commandMenuOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setSelectedTask: (task) => set({ selectedTask: task }),
  setTaskModalOpen: (open) => set({ isTaskModalOpen: open }),
  setProjectModalOpen: (open) => set({ isProjectModalOpen: open }),
  setSettingsOpen: (open) => set({ isSettingsOpen: open }),

  // Chat Actions
  addChatMessage: (msg) => set((state) => ({
    chatMessages: [
      ...state.chatMessages,
      {
        ...msg,
        id: Math.random().toString(36).substring(7),
        timestamp: new Date(),
      }
    ]
  })),
  setAiResponding: (responding) => set({ isAiResponding: responding }),
  updateLastMessageToolCalls: (toolCalls) => set((state) => {
    const messages = [...state.chatMessages];
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.sender === 'assistant') {
        lastMsg.toolCalls = toolCalls;
      }
    }
    return { chatMessages: messages };
  }),
  clearChat: () => set({ chatMessages: [] }),
}));
