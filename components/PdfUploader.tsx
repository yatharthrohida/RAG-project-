'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DocumentItem {
  id: string;
  name: string;
  filePath: string;
  createdAt: string;
  totalChunks: number;
}

interface PdfUploaderProps {
  onUploadSuccess: (newDoc: DocumentItem) => void;
}

export function PdfUploader({ onUploadSuccess }: PdfUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = async (file: File) => {
    setError(null);
    setSuccessMsg(null);

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setError('File size exceeds 25MB limit.');
      return;
    }

    setIsUploading(true);
    setUploadStep('Saving to Supabase Storage & Extracting Text...');

    try {
      const formData = new FormData();
      formData.append('file', file);

      setTimeout(() => {
        if (isUploading) setUploadStep('Chunking Text & Generating OpenAI Embeddings...');
      }, 1500);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to process document');
      }

      setSuccessMsg(`Successfully processed "${result.document.name}" (${result.document.totalChunks} chunks indexed)`);
      onUploadSuccess(result.document);
    } catch (err: any) {
      console.error('Upload Error:', err);
      setError(err?.message || 'An error occurred during upload.');
    } finally {
      setIsUploading(false);
      setUploadStep('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileSelect}
        className="hidden"
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          'relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 group',
          isDragging
            ? 'border-purple-400 bg-purple-600/15 scale-[0.99] shadow-lg shadow-purple-950/60'
            : 'border-purple-900/60 hover:border-purple-500/60 bg-[#170a29]/50 hover:bg-[#1f0d38]/80',
          isUploading && 'pointer-events-none opacity-80 border-purple-500/40'
        )}
      >
        <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200 border border-purple-500/20 shadow-md shadow-purple-950/40">
          {isUploading ? (
            <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
          ) : (
            <UploadCloud className="w-6 h-6 text-purple-400 group-hover:text-purple-300" />
          )}
        </div>

        {isUploading ? (
          <div className="text-center space-y-1.5">
            <p className="text-sm font-semibold text-purple-300 flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 animate-pulse text-fuchsia-400" /> Processing PDF...
            </p>
            <p className="text-xs text-purple-300/70">{uploadStep}</p>
          </div>
        ) : (
          <div className="text-center space-y-1">
            <p className="text-sm font-medium text-purple-200">
              <span className="text-purple-400 font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-purple-400/60">PDF documents up to 25MB</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-3 p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/50 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
}
