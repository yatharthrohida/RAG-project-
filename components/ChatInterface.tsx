'use client';

import React, { useRef, useEffect } from 'react';
import { useChat } from 'ai/react';
import {
  Send,
  Bot,
  User,
  Sparkles,
  RefreshCw,
  FileText,
  Zap,
  CornerDownLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInterfaceProps {
  selectedDocumentId: string | null;
  selectedDocumentName?: string | null;
}

export function ChatInterface({
  selectedDocumentId,
  selectedDocumentName,
}: ChatInterfaceProps) {
  const { messages, input, handleInputChange, handleSubmit, isLoading, reload, setInput } =
    useChat({
      api: '/api/chat',
      body: {
        documentId: selectedDocumentId,
      },
    });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const presetPrompts = [
    'Provide a high-level summary of this document.',
    'What are the key takeaways and main arguments?',
    'List any critical metrics, dates, or quantitative facts.',
  ];

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <div className="flex flex-col h-full bg-[#130722]/70 rounded-2xl border border-purple-900/40 overflow-hidden shadow-2xl backdrop-blur-xl">
      {/* Header Banner */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-purple-900/40 bg-[#170a29]/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-fuchsia-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-purple-100 flex items-center gap-2">
              Yatharth's LLM Assistant
              <span className="text-[10px] bg-purple-500/20 text-purple-200 border border-purple-500/30 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" /> gpt-4o-mini
              </span>
            </h2>
            <p className="text-xs text-purple-300/70 flex items-center gap-1.5 mt-0.5">
              Context Target:{' '}
              {selectedDocumentName ? (
                <span className="text-purple-200 font-medium flex items-center gap-1 bg-purple-500/15 px-2 py-0.5 rounded border border-purple-500/30 truncate max-w-[200px]">
                  <FileText className="w-3 h-3 text-purple-400 shrink-0" />
                  {selectedDocumentName}
                </span>
              ) : (
                <span className="text-emerald-300 font-medium bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30">
                  All Uploaded Documents
                </span>
              )}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={() => reload()}
            className="p-2 text-purple-300 hover:text-purple-100 bg-purple-950/60 hover:bg-purple-900/80 border border-purple-800/60 rounded-lg transition-colors text-xs flex items-center gap-1.5 shadow-sm"
            title="Regenerate last response"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Regenerate</span>
          </button>
        )}
      </div>

      {/* Messages Stream Container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto my-auto space-y-4 py-12">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300 shadow-xl shadow-purple-950/60">
              <Sparkles className="w-7 h-7 animate-pulse text-fuchsia-400" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-purple-100">
                Ask Yatharth's LLM anything about your documents
              </h3>
              <p className="text-xs text-purple-300/70 leading-relaxed">
                Your prompt is embedded and matched against Supabase vector chunks with pgvector HNSW search.
              </p>
            </div>

            {/* Quick Suggestion Chips */}
            <div className="w-full space-y-2 pt-2">
              <p className="text-[11px] font-semibold text-purple-400/70 uppercase tracking-wider text-left">
                Suggested Starter Prompts:
              </p>
              {presetPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handlePromptClick(prompt)}
                  className="w-full text-left text-xs p-3 rounded-xl bg-[#170a29]/50 hover:bg-[#200d3d]/80 border border-purple-900/50 hover:border-purple-500/50 text-purple-200 hover:text-purple-100 transition-all duration-200 flex items-center justify-between group shadow-sm"
                >
                  <span>{prompt}</span>
                  <CornerDownLeft className="w-3.5 h-3.5 text-purple-500/60 group-hover:text-purple-300 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.role === 'user';
            return (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-3 max-w-3xl',
                  isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold shadow-md',
                    isUser
                      ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-purple-600/30'
                      : 'bg-purple-950/80 border border-purple-800 text-purple-300 shadow-purple-950/50'
                  )}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={cn(
                    'p-4 rounded-2xl text-xs sm:text-sm leading-relaxed max-w-[85%] sm:max-w-[88%] space-y-2 shadow-lg',
                    isUser
                      ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-tr-none shadow-purple-950/50'
                      : 'bg-[#150929]/90 border border-purple-900/60 text-purple-100 rounded-tl-none backdrop-blur-md'
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex items-start gap-3 max-w-3xl mr-auto">
            <div className="w-8 h-8 rounded-lg bg-purple-950/80 border border-purple-800 text-purple-300 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-[#150929]/90 border border-purple-900/60 text-purple-300/80 rounded-tl-none flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-fuchsia-400 animate-ping" />
              <span>Searching vector embeddings & generating response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 border-t border-purple-900/40 bg-[#170a29]/60">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder={
              selectedDocumentName
                ? `Ask Yatharth's LLM about "${selectedDocumentName}"...`
                : "Ask Yatharth's LLM across all uploaded documents..."
            }
            className="flex-1 bg-[#120624]/90 border border-purple-900/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-purple-100 placeholder-purple-400/50 focus:outline-none focus:border-purple-500/70 focus:ring-1 focus:ring-purple-500/50 transition-all pr-12"
          />

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1.5 bottom-1.5 px-3 rounded-lg bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 disabled:opacity-40 disabled:hover:from-purple-600 disabled:hover:to-violet-600 text-white font-medium transition-all duration-150 flex items-center justify-center shadow-lg shadow-purple-600/30"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="flex items-center justify-between px-1 mt-2 text-[10px] text-purple-400/60">
          <span>Yatharth's LLM powered by Supabase pgvector & OpenAI</span>
          <span>Press Enter to send</span>
        </div>
      </div>
    </div>
  );
}
