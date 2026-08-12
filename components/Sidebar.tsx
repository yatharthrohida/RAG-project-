'use client';

import React from 'react';
import { PdfUploader } from './PdfUploader';
import { DocumentList, DocumentItem } from './DocumentList';
import { Database, ShieldCheck, Sparkles, Layers } from 'lucide-react';

interface SidebarProps {
  documents: DocumentItem[];
  selectedDocumentId: string | null;
  onSelectDocument: (id: string | null) => void;
  onUploadSuccess: (newDoc: DocumentItem) => void;
}

export function Sidebar({
  documents,
  selectedDocumentId,
  onSelectDocument,
  onUploadSuccess,
}: SidebarProps) {
  return (
    <div className="flex flex-col h-full bg-[#130722]/70 rounded-2xl border border-purple-900/40 p-5 space-y-6 shadow-2xl backdrop-blur-xl">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-purple-900/40 pb-4">
        <div>
          <h2 className="text-base font-bold text-purple-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-400" /> Document Vault
          </h2>
          <p className="text-xs text-purple-300/70 mt-0.5">
            Upload & manage vector indexed PDFs
          </p>
        </div>
        <span className="text-[10px] bg-purple-950/80 text-purple-200 font-mono px-2 py-1 rounded border border-purple-800/50 flex items-center gap-1">
          <Database className="w-3 h-3 text-fuchsia-400" /> pgvector
        </span>
      </div>

      {/* PDF Drag & Drop Uploader */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-purple-300/80 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Add Document
        </label>
        <PdfUploader onUploadSuccess={onUploadSuccess} />
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-hidden">
        <DocumentList
          documents={documents}
          selectedDocumentId={selectedDocumentId}
          onSelectDocument={onSelectDocument}
        />
      </div>

      {/* Footer Info Badge */}
      <div className="pt-3 border-t border-purple-900/40 flex items-center justify-between text-[11px] text-purple-400/60">
        <span className="flex items-center gap-1 text-purple-300">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> RLS Protected
        </span>
        <span>HNSW Cosine Index</span>
      </div>
    </div>
  );
}
