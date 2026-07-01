import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { sendChatMessageToGemini } from '../services/geminiService';
import type { ToolExecutionLog } from '../types';
import { 
  Sparkles, 
  X, 
  Send, 
  Trash2, 
  Settings, 
  Loader2, 
  Check, 
  AlertCircle,
  Terminal,
  ChevronRight
} from 'lucide-react';

const SUGGESTIONS = [
  'Resume el avance del proyecto.',
  'Estima el tiempo necesario para completarlo.',
  'Crea tareas para lanzar una campaña de marketing.',
  'Mueve mis tareas de backlog a todo.',
  'Muestra las tareas con prioridad urgente.'
];

export const ChatSidebar: React.FC = () => {
  const {
    chatOpen,
    setChatOpen,
    chatMessages,
    addChatMessage,
    isAiResponding,
    setAiResponding,
    clearChat,
    setSettingsOpen
  } = useAppStore();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatApiKey = localStorage.getItem('linear_gemini_api_key') || '';

  // Auto-scroll al final del chat cuando hay nuevos mensajes
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (chatOpen) {
      scrollToBottom();
    }
  }, [chatMessages, chatOpen, isAiResponding]);

  if (!chatOpen) return null;

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    // Validar API Key de Gemini antes de enviar
    if (!chatApiKey) {
      addChatMessage({
        sender: 'assistant',
        content: '⚠️ No has configurado tu API Key de Google Gemini. Por favor, haz clic en el botón de Configuración abajo o en la barra lateral para ingresarla y poder utilizar el Asistente de IA.'
      });
      setInput('');
      return;
    }

    // Guardar mensaje del usuario
    addChatMessage({
      sender: 'user',
      content: textToSend
    });
    
    setInput('');
    setAiResponding(true);

    // Preparar el historial para Gemini (formato simple para el SDK)
    const history = chatMessages.map(msg => ({
      role: msg.sender === 'user' ? ('user' as const) : ('model' as const),
      parts: [{ text: msg.content }]
    }));

    // Agregar mensaje vacío del asistente que recibirá las tool calls en tiempo real
    addChatMessage({
      sender: 'assistant',
      content: '',
      toolCalls: []
    });

    try {
      // Llamar al servicio de Gemini
      const result = await sendChatMessageToGemini(textToSend, chatApiKey, history);

      // Actualizar el último mensaje con el texto final y los logs de herramientas finales
      useAppStore.setState((state) => {
        const messages = [...state.chatMessages];
        if (messages.length > 0) {
          const lastMsg = messages[messages.length - 1];
          if (lastMsg.sender === 'assistant') {
            lastMsg.content = result.text;
            lastMsg.toolCalls = result.toolLogs;
          }
        }
        return { chatMessages: messages, isAiResponding: false };
      });
    } catch (err: any) {
      console.error('Error en el agente de IA:', err);
      // Actualizar el último mensaje con el error
      useAppStore.setState((state) => {
        const messages = [...state.chatMessages];
        if (messages.length > 0) {
          const lastMsg = messages[messages.length - 1];
          if (lastMsg.sender === 'assistant') {
            lastMsg.content = `Hubo un error al procesar tu solicitud: ${err.message || 'Error desconocido'}. Asegúrate de que tu API Key sea válida y que tengas conexión a internet.`;
          }
        }
        return { chatMessages: messages, isAiResponding: false };
      });
    }
  };

  const renderToolCall = (tool: ToolExecutionLog, idx: number) => {
    return (
      <div key={idx} className="bg-black/40 border border-border/80 rounded px-2.5 py-1.5 font-mono text-[10px] text-muted space-y-1">
        <div className="flex items-center gap-2 justify-between">
          <div className="flex items-center gap-1.5 text-brand-light">
            <Terminal size={12} />
            <span>{tool.name}</span>
          </div>
          <div>
            {tool.status === 'running' && <Loader2 size={12} className="animate-spin text-brand" />}
            {tool.status === 'success' && <Check size={12} className="text-emerald-400" />}
            {tool.status === 'error' && <AlertCircle size={12} className="text-red-400" />}
          </div>
        </div>
        <div className="text-[9px] opacity-60 overflow-x-auto whitespace-pre-wrap max-h-12 scrollbar-thin">
          args: {JSON.stringify(tool.args)}
        </div>
        {tool.result && (
          <div className="text-[9px] text-emerald-400/80 border-t border-border/40 pt-1 mt-1 truncate">
            res: {JSON.stringify(tool.result)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-80 bg-sidebar border-l border-border h-full flex flex-col z-20 shrink-0 animate-slide-in-right">
      {/* Cabecera del Chat */}
      <div className="p-4 border-b border-border flex items-center justify-between bg-sidebar/50">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-brand" />
          <span className="font-semibold text-sm text-foreground">Linear AI</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={clearChat}
            className="p-1.5 text-muted hover:text-foreground rounded hover:bg-white/5 transition-colors"
            title="Limpiar conversación"
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={() => setChatOpen(false)}
            className="p-1.5 text-muted hover:text-foreground rounded hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Historial de Mensajes */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col justify-center py-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center mx-auto text-brand">
                <Sparkles size={20} />
              </div>
              <h4 className="text-xs font-semibold text-foreground">Asistente de Inteligencia Artificial</h4>
              <p className="text-[11px] text-muted max-w-[200px] mx-auto leading-relaxed">
                Pregúntame para crear tareas, modificar estados, estimar tiempos o resumir el proyecto en lenguaje natural.
              </p>
            </div>

            {/* Sugerencias */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold text-muted tracking-wider uppercase px-1">Sugerencias</span>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(s)}
                  className="w-full text-left text-[11px] text-muted hover:text-foreground bg-card hover:bg-accent border border-border/60 hover:border-brand/30 p-2 rounded-md transition-all flex items-center gap-1 group"
                >
                  <ChevronRight size={12} className="text-brand opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="line-clamp-1">{s}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}>
                <span className="text-[9px] text-muted px-1">
                  {isUser ? 'Tú' : 'Linear AI'}
                </span>
                
                <div className={`max-w-[90%] rounded-lg p-3 text-xs leading-relaxed ${
                  isUser 
                    ? 'bg-brand text-white font-medium rounded-tr-none' 
                    : 'bg-card border border-border text-foreground rounded-tl-none'
                }`}>
                  {/* Contenido de Texto */}
                  {msg.content ? (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  ) : (
                    !isUser && msg.toolCalls && msg.toolCalls.length > 0 ? (
                      <span className="text-muted italic flex items-center gap-1.5">
                        <Loader2 size={12} className="animate-spin" /> Ejecutando comandos...
                      </span>
                    ) : (
                      <span className="text-muted italic">Pensando...</span>
                    )
                  )}

                  {/* Logs de Herramientas (si existen) */}
                  {!isUser && msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mt-2.5 pt-2.5 border-t border-border/50 space-y-1.5">
                      {msg.toolCalls.map((tool, idx) => renderToolCall(tool, idx))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Caja de Texto de Entrada */}
      <div className="p-3 border-t border-border bg-sidebar/50">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="relative"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isAiResponding}
            placeholder={isAiResponding ? 'Linear AI está pensando...' : 'Escribe una instrucción...'}
            className="w-full bg-card border border-border rounded-lg pl-3 pr-10 py-2.5 text-xs text-foreground placeholder:text-muted/50 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30 transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isAiResponding}
            className="absolute right-1.5 top-1.5 p-1.5 bg-brand text-white rounded-md hover:bg-brand-hover disabled:opacity-30 disabled:hover:bg-brand transition-all"
          >
            {isAiResponding ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Send size={12} />
            )}
          </button>
        </form>
        
        {/* Enlace rápido a ajustes si no hay API Key */}
        {!chatApiKey && (
          <div className="mt-2 flex items-center justify-between text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 p-2 rounded">
            <span>Falta configurar la API Key de Gemini</span>
            <button
              onClick={() => setSettingsOpen(true)}
              className="font-semibold underline hover:text-red-300 flex items-center gap-0.5"
            >
              <Settings size={10} /> Configurar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
