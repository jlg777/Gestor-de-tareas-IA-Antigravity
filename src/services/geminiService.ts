import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import type { FunctionDeclaration } from '@google/generative-ai';
import { useAppStore } from '../store/useAppStore';
import type { ToolExecutionLog, TaskStatus, TaskPriority } from '../types';

// Definición de las herramientas (Tools) para Gemini
const createProjectDeclaration: FunctionDeclaration = {
  name: 'create_project',
  description: 'Crea un nuevo proyecto en el espacio de trabajo.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      name: {
        type: SchemaType.STRING,
        description: 'El nombre del proyecto (ej. "Landing Page", "Reclutamiento").',
      },
      description: {
        type: SchemaType.STRING,
        description: 'Breve descripción del propósito del proyecto.',
      },
    },
    required: ['name'],
  },
};

const updateProjectDeclaration: FunctionDeclaration = {
  name: 'update_project',
  description: 'Modifica el nombre o descripción de un proyecto existente.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      id: {
        type: SchemaType.STRING,
        description: 'El ID único del proyecto a actualizar.',
      },
      name: {
        type: SchemaType.STRING,
        description: 'Nuevo nombre del proyecto.',
      },
      description: {
        type: SchemaType.STRING,
        description: 'Nueva descripción del proyecto.',
      },
    },
    required: ['id'],
  },
};

const listTasksDeclaration: FunctionDeclaration = {
  name: 'list_tasks',
  description: 'Consulta y lista las tareas del usuario. Puede filtrarse por proyecto, estado y prioridad.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      project_id: {
        type: SchemaType.STRING,
        description: 'ID del proyecto para filtrar tareas. Opcional.',
      },
      status: {
        type: SchemaType.STRING,
        description: 'Estado de la tarea ("backlog", "todo", "in_progress", "done"). Opcional.',
      },
      priority: {
        type: SchemaType.STRING,
        description: 'Prioridad de la tarea ("none", "low", "medium", "high", "urgent"). Opcional.',
      },
    },
  },
};

const createTaskDeclaration: FunctionDeclaration = {
  name: 'create_task',
  description: 'Crea una nueva tarea asociada a un proyecto.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      project_id: {
        type: SchemaType.STRING,
        description: 'El ID del proyecto al que pertenecerá la tarea.',
      },
      title: {
        type: SchemaType.STRING,
        description: 'El título o nombre de la tarea.',
      },
      description: {
        type: SchemaType.STRING,
        description: 'Descripción detallada de lo que se debe hacer en la tarea.',
      },
      status: {
        type: SchemaType.STRING,
        description: 'Estado inicial: "backlog", "todo" (defecto), "in_progress", "done".',
      },
      priority: {
        type: SchemaType.STRING,
        description: 'Prioridad de la tarea: "none" (defecto), "low", "medium", "high", "urgent".',
      },
      assignee_id: {
        type: SchemaType.STRING,
        description: 'ID del miembro asignado a la tarea (UUID). Opcional.',
      },
      due_date: {
        type: SchemaType.STRING,
        description: 'Fecha límite de la tarea en formato YYYY-MM-DD. Opcional.',
      },
      estimated_hours: {
        type: SchemaType.INTEGER,
        description: 'Estimación de horas de trabajo (entero). Opcional.',
      },
    },
    required: ['project_id', 'title'],
  },
};

const updateTaskDeclaration: FunctionDeclaration = {
  name: 'update_task',
  description: 'Modifica los campos de una tarea existente.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      id: {
        type: SchemaType.STRING,
        description: 'El ID único de la tarea a modificar.',
      },
      title: {
        type: SchemaType.STRING,
        description: 'Nuevo título de la tarea.',
      },
      description: {
        type: SchemaType.STRING,
        description: 'Nueva descripción de la tarea.',
      },
      status: {
        type: SchemaType.STRING,
        description: 'Nuevo estado de la tarea ("backlog", "todo", "in_progress", "done").',
      },
      priority: {
        type: SchemaType.STRING,
        description: 'Nueva prioridad ("none", "low", "medium", "high", "urgent").',
      },
      assignee_id: {
        type: SchemaType.STRING,
        description: 'ID del miembro asignado (UUID). Para desasignar, usar null.',
      },
      due_date: {
        type: SchemaType.STRING,
        description: 'Nueva fecha límite en formato YYYY-MM-DD. Para eliminarla, usar null.',
      },
      estimated_hours: {
        type: SchemaType.INTEGER,
        description: 'Nueva estimación en horas. Para eliminarla, usar null.',
      },
    },
    required: ['id'],
  },
};

const deleteTaskDeclaration: FunctionDeclaration = {
  name: 'delete_task',
  description: 'Elimina una tarea permanentemente.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      id: {
        type: SchemaType.STRING,
        description: 'El ID único de la tarea a eliminar.',
      },
    },
    required: ['id'],
  },
};

const projectSummaryDeclaration: FunctionDeclaration = {
  name: 'project_summary',
  description: 'Obtiene un resumen del estado actual del proyecto (nombre, descripción y lista de tareas con sus estados).',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      project_id: {
        type: SchemaType.STRING,
        description: 'El ID único del proyecto a resumir.',
      },
    },
    required: ['project_id'],
  },
};

const estimateProjectDeclaration: FunctionDeclaration = {
  name: 'estimate_project',
  description: 'Obtiene las tareas y sus horas estimadas para calcular el tiempo total necesario para completar el proyecto.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      project_id: {
        type: SchemaType.STRING,
        description: 'El ID único del proyecto.',
      },
    },
    required: ['project_id'],
  },
};

// Instanciar todas las declaraciones de herramientas
const tools = [
  {
    functionDeclarations: [
      createProjectDeclaration,
      updateProjectDeclaration,
      listTasksDeclaration,
      createTaskDeclaration,
      updateTaskDeclaration,
      deleteTaskDeclaration,
      projectSummaryDeclaration,
      estimateProjectDeclaration,
    ],
  },
];

// Función para ejecutar la llamada a una herramienta localmente
const executeTool = async (name: string, args: any): Promise<any> => {
  const store = useAppStore.getState();

  switch (name) {
    case 'create_project': {
      const project = await store.createProject(args.name, args.description);
      return project ? { success: true, project } : { success: false, error: 'No se pudo crear el proyecto' };
    }
    case 'update_project': {
      const project = await store.updateProject(args.id, args);
      return project ? { success: true, project } : { success: false, error: 'No se pudo actualizar el proyecto' };
    }
    case 'list_tasks': {
      let filteredTasks = [...store.tasks];
      if (args.project_id) {
        filteredTasks = filteredTasks.filter((t) => t.project_id === args.project_id);
      }
      if (args.status) {
        filteredTasks = filteredTasks.filter((t) => t.status === args.status);
      }
      if (args.priority) {
        filteredTasks = filteredTasks.filter((t) => t.priority === args.priority);
      }
      return { success: true, tasks: filteredTasks.map(t => ({
        id: t.id,
        title: t.title,
        status: t.status,
        priority: t.priority,
        due_date: t.due_date,
        estimated_hours: t.estimated_hours,
        assignee_id: t.assignee_id
      })) };
    }
    case 'create_task': {
      const task = await store.createTask({
        project_id: args.project_id,
        title: args.title,
        description: args.description || '',
        status: (args.status as TaskStatus) || 'todo',
        priority: (args.priority as TaskPriority) || 'none',
        assignee_id: args.assignee_id || null,
        due_date: args.due_date || null,
        estimated_hours: args.estimated_hours || null,
      });
      return task ? { success: true, task } : { success: false, error: 'No se pudo crear la tarea' };
    }
    case 'update_task': {
      const { id, ...updates } = args;
      const task = await store.updateTask(id, updates);
      return task ? { success: true, task } : { success: false, error: 'No se pudo actualizar la tarea' };
    }
    case 'delete_task': {
      const success = await store.deleteTask(args.id);
      return { success };
    }
    case 'project_summary': {
      const project = store.projects.find((p) => p.id === args.project_id);
      const tasks = store.tasks.filter((t) => t.project_id === args.project_id);
      if (!project) return { success: false, error: 'Proyecto no encontrado' };
      return {
        success: true,
        project: { name: project.name, description: project.description },
        tasks: tasks.map((t) => ({ title: t.title, status: t.status, priority: t.priority })),
      };
    }
    case 'estimate_project': {
      const project = store.projects.find((p) => p.id === args.project_id);
      const tasks = store.tasks.filter((t) => t.project_id === args.project_id);
      if (!project) return { success: false, error: 'Proyecto no encontrado' };
      
      const estimatedTasks = tasks.filter((t) => t.estimated_hours !== null && t.status !== 'done');
      const unestimatedTasks = tasks.filter((t) => t.estimated_hours === null && t.status !== 'done');
      const totalHours = estimatedTasks.reduce((sum, t) => sum + (t.estimated_hours || 0), 0);

      return {
        success: true,
        projectName: project.name,
        totalTasksPending: tasks.filter(t => t.status !== 'done').length,
        estimatedTasksCount: estimatedTasks.length,
        unestimatedTasksCount: unestimatedTasks.length,
        totalEstimatedHours: totalHours,
        unestimatedTasksList: unestimatedTasks.map((t) => t.title),
      };
    }
    default:
      return { error: `Herramienta '${name}' no implementada.` };
  }
};

// Función principal para interactuar con la IA de Gemini
export const sendChatMessageToGemini = async (
  prompt: string,
  apiKey: string,
  chatHistory: { role: 'user' | 'model'; parts: { text: string }[] }[]
): Promise<{ text: string; toolLogs: ToolExecutionLog[] }> => {
  const ai = new GoogleGenerativeAI(apiKey);
  
  // Usar gemini-2.5-flash para velocidad y excelente soporte de herramientas
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: `Eres "Linear AI", un asistente inteligente de gestión de proyectos integrado en una aplicación clon de Linear.
Tu objetivo es ayudar al usuario a administrar sus proyectos y tareas de forma rápida y eficiente.
Tienes acceso a herramientas reales que modifican la base de datos Supabase del usuario. No inventes datos ni simules acciones.
Cuando el usuario te pida realizar una acción (crear, actualizar, eliminar, listar), utiliza la herramienta adecuada.
Si un parámetro requerido no está claro (por ejemplo, a qué proyecto añadir una tarea si hay varios), puedes listar los proyectos primero o preguntar.
Intenta inferir valores si es razonable (por ejemplo, si el usuario dice "diseñar logo", el título es "Diseñar logo").
Si te piden estimar un proyecto o resumirlo, usa las herramientas específicas para obtener la información real y luego redacta una respuesta clara y profesional en español.
Mantén tus respuestas breves, estructuradas y con tono profesional, similar a la estética limpia de Linear.`,
    tools: tools,
  });

  // Convertir el historial al formato del SDK de Gemini
  const chat = model.startChat({
    history: chatHistory
  });

  const toolLogs: ToolExecutionLog[] = [];
  const store = useAppStore.getState();

  // Enviar el mensaje inicial del usuario
  let result = await chat.sendMessage(prompt);
  let response = result.response;
  let functionCalls = response.functionCalls();

  // Bucle de llamadas a herramientas (Multi-turn tool calling)
  while (functionCalls && functionCalls.length > 0) {
    const functionResponses = [];

    for (const call of functionCalls) {
      const logEntry: ToolExecutionLog = {
        name: call.name,
        args: call.args,
        status: 'running',
      };
      
      toolLogs.push(logEntry);
      // Actualizar el estado en tiempo real en la interfaz de usuario
      store.updateLastMessageToolCalls([...toolLogs]);

      try {
        // Ejecutar la acción real en Supabase/Zustand
        const executionResult = await executeTool(call.name, call.args);
        
        logEntry.status = 'success';
        logEntry.result = executionResult;
        
        functionResponses.push({
          functionResponse: {
            name: call.name,
            response: executionResult,
          },
        });
      } catch (err: any) {
        console.error(`Error al ejecutar herramienta ${call.name}:`, err);
        logEntry.status = 'error';
        logEntry.result = { error: err.message };

        functionResponses.push({
          functionResponse: {
            name: call.name,
            response: { success: false, error: err.message },
          },
        });
      }

      // Actualizar los logs en la interfaz
      store.updateLastMessageToolCalls([...toolLogs]);
    }

    // Enviar las respuestas de las funciones de vuelta a Gemini
    result = await chat.sendMessage(functionResponses);
    response = result.response;
    functionCalls = response.functionCalls();
  }

  // Devolver el texto final y los logs de las herramientas ejecutadas
  return {
    text: response.text() || 'Acción completada con éxito.',
    toolLogs,
  };
};
