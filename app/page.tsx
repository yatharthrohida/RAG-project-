'use client';

import React, { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { ChatInterface } from '@/components/ChatInterface';
import { DocumentItem } from '@/components/DocumentList';
import { Sparkles, Brain, Cpu, FileText, MessageSquare, Flame } from 'lucide-react';

export default function Home() {
  const [documents, setDocuments] = useState<DocumentItem[]>([
    {
      id: 'demo-doc-1',
      name: 'RAG_Architecture_Whitepaper.pdf',
      filePath: 'demo/RAG_Architecture_Whitepaper.pdf',
      createdAt: new Date().toISOString(),
      totalChunks: 18,
    },
  ]);

  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [activeMobileTab, setActiveMobileTab] = useState<'docs' | 'chat'>('chat');

  const handleUploadSuccess = (newDoc: DocumentItem) => {
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedDocumentId(newDoc.id);
  };

  const selectedDoc = documents.find((d) => d.id === selectedDocumentId);

  return (
    <div className="min-h-screen bg-[#0d0517] text-purple-100 flex flex-col font-sans selection:bg-purple-500/30 selection:text-purple-200">
      {/* Dynamic Purplish Background Glow Accents */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-fuchsia-600/15 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 border-b border-purple-900/40 bg-[#0d0517]/85 backdrop-blur-xl px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-lg shadow-purple-950/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-fuchsia-500 to-violet-600 p-0.5 shadow-lg shadow-purple-500/30">
            <div className="w-full h-full bg-[#0d0517] rounded-[10px] flex items-center justify-center">
              <Brain className="w-5 h-5 text-purple-300" />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-fuchsia-200 to-violet-100 flex items-center gap-2 tracking-tight">
              Yatharth's LLM <span className="text-xs font-medium text-purple-400/80 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">RAG Chat</span>
            </h1>
            <p className="text-xs text-purple-400/70 hidden sm:block">
              Interactive Document Intelligence powered by Supabase & OpenAI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-xs bg-purple-950/60 border border-purple-800/40 px-3 py-1.5 rounded-lg text-purple-200 shadow-inner">
            <Cpu className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>text-embedding-3-small</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs bg-gradient-to-r from-purple-600/20 to-fuchsia-600/20 border border-purple-500/30 text-purple-200 px-3 py-1.5 rounded-lg font-medium shadow-md shadow-purple-950/40">
            <Sparkles className="w-3.5 h-3.5 text-purple-300 animate-pulse" />
            <span>pgvector HNSW</span>
          </div>
        </div>
      </header>

      {/* Mobile View Tab Switcher */}
      <div className="lg:hidden flex border-b border-purple-900/40 bg-purple-950/40 p-1">
        <button
          onClick={() => setActiveMobileTab('docs')}
          className={`flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeMobileTab === 'docs'
              ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-md shadow-purple-950/60'
              : 'text-purple-300/70 hover:text-purple-200'
          }`}
        >
          <FileText className="w-4 h-4" /> Documents ({documents.length})
        </button>
        <button
          onClick={() => setActiveMobileTab('chat')}
          className={`flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeMobileTab === 'chat'
              ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-md shadow-purple-950/60'
              : 'text-purple-300/70 hover:text-purple-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Yatharth's LLM Chat
        </button>
      </div>

      {/* Main Split-Screen Dashboard Layout */}
      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-80px)] overflow-hidden">
        {/* Left Side: Drag-and-Drop PDF Uploader & Document List */}
        <div
          className={`lg:col-span-4 h-full overflow-hidden ${
            activeMobileTab === 'docs' ? 'block' : 'hidden lg:block'
          }`}
        >
          <Sidebar
            documents={documents}
            selectedDocumentId={selectedDocumentId}
            onSelectDocument={setSelectedDocumentId}
            onUploadSuccess={handleUploadSuccess}
          />
        </div>

        {/* Right Side: Real-Time Streaming Chat Interface */}
        <div
          className={`lg:col-span-8 h-full overflow-hidden ${
            activeMobileTab === 'chat' ? 'block' : 'hidden lg:block'
          }`}
        >
          <ChatInterface
            selectedDocumentId={selectedDocumentId}
            selectedDocumentName={selectedDoc?.name}
          />
        </div>
      </main>
    </div>
  );
}
