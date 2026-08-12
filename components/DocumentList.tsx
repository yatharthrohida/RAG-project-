'use client';

import React, { useState } from 'react';
import { FileText, Layers, Clock, Check, Search, FileCode2, Sparkles, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DocumentItem {
  id: string;
  name: string;
  filePath: string;
  createdAt: string;
  totalChunks: number;
}

interface DocumentListProps {
  documents: DocumentItem[];
  selectedDocumentId: string | null;
  onSelectDocument: (id: string | null) => void;
}

export function DocumentList({
  documents,
  selectedDocumentId,
  onSelectDocument,
}: DocumentListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocs = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-purple-300/80 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-purple-400" /> Uploaded Documents ({documents.length})
        </h3>
        {selectedDocumentId && (
          <button
            onClick={() => onSelectDocument(null)}
            className="text-[11px] text-purple-300 hover:text-purple-200 transition-colors flex items-center gap-1 bg-purple-500/15 px-2 py-0.5 rounded-full border border-purple-500/30"
          >
            Clear Filter
          </button>
        )}
      </div>

      {documents.length > 0 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-purple-400/60" />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#170a29]/80 border border-purple-900/60 rounded-lg pl-8 pr-3 py-1.5 text-xs text-purple-100 placeholder-purple-400/50 focus:outline-none focus:border-purple-500/60 transition-colors"
          />
        </div>
      )}

      {/* Select All Option */}
      {documents.length > 0 && (
        <button
          onClick={() => onSelectDocument(null)}
          className={cn(
            'w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all text-xs font-medium border',
            selectedDocumentId === null
              ? 'bg-purple-600/20 border-purple-500/50 text-purple-100 shadow-md shadow-purple-950/40'
              : 'bg-[#170a29]/40 border-purple-900/40 text-purple-300/70 hover:bg-[#1f0d38]/80 hover:text-purple-200'
          )}
        >
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-purple-400" />
            <span>Search All Documents</span>
          </div>
          {selectedDocumentId === null && (
            <span className="text-[10px] bg-purple-500/25 text-purple-200 font-semibold px-2 py-0.5 rounded-full border border-purple-500/30">
              Active
            </span>
          )}
        </button>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[160px]">
        {filteredDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center border border-dashed border-purple-900/40 rounded-xl bg-[#170a29]/30">
            <FileText className="w-8 h-8 text-purple-500/40 mb-2" />
            <p className="text-xs font-medium text-purple-300/80">
              {documents.length === 0
                ? 'No documents uploaded yet.'
                : 'No matching documents found.'}
            </p>
            <p className="text-[11px] text-purple-400/50 mt-0.5">
              Upload a PDF above to start querying context.
            </p>
          </div>
        ) : (
          filteredDocs.map((doc) => {
            const isSelected = selectedDocumentId === doc.id;
            return (
              <div
                key={doc.id}
                onClick={() => onSelectDocument(doc.id)}
                className={cn(
                  'group relative flex items-start justify-between p-3 rounded-xl cursor-pointer border transition-all duration-150',
                  isSelected
                    ? 'bg-purple-600/20 border-purple-500/60 shadow-md shadow-purple-950/60'
                    : 'bg-[#170a29]/50 border-purple-900/40 hover:border-purple-700/60 hover:bg-[#1f0d38]/90'
                )}
              >
                <div className="flex items-start gap-2.5 min-w-0 pr-2">
                  <div
                    className={cn(
                      'p-2 rounded-lg shrink-0 mt-0.5 transition-colors',
                      isSelected
                        ? 'bg-purple-500/25 text-purple-300 border border-purple-500/30'
                        : 'bg-purple-950/60 text-purple-400/80 group-hover:text-purple-200'
                    )}
                  >
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'text-xs font-medium truncate leading-snug',
                        isSelected ? 'text-purple-100 font-semibold' : 'text-purple-200'
                      )}
                    >
                      {doc.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-purple-300/70">
                      <span className="flex items-center gap-1 bg-purple-950/80 px-1.5 py-0.5 rounded text-[10px] border border-purple-900/60">
                        <FileCode2 className="w-3 h-3 text-fuchsia-400" />
                        {doc.totalChunks || 'Indexed'} chunks
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  {isSelected ? (
                    <span className="w-5 h-5 rounded-full bg-gradient-to-r from-purple-500 to-violet-500 text-slate-950 flex items-center justify-center shadow-md shadow-purple-500/30">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="text-[10px] text-purple-400/50 opacity-0 group-hover:opacity-100 transition-opacity">
                      Select
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
