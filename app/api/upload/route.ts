import { NextRequest, NextResponse } from 'next/server';
import pdfParse from 'pdf-parse';
import { createSupabaseClient } from '@/lib/supabase/server';
import { chunkText } from '@/lib/chunker';
import { generateEmbeddings } from '@/lib/openai';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const supabase = createSupabaseClient(authHeader);

    // Verify user authentication with fallback for local dev/testing
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let client = supabase;
    let userId = user?.id;

    if (!userId) {
      try {
        const { createSupabaseAdminClient } = await import('@/lib/supabase/server');
        client = createSupabaseAdminClient();
        userId = '00000000-0000-0000-0000-000000000000';
      } catch (err) {
        return NextResponse.json(
          { error: 'Unauthorized. Please provide a valid authentication token or configure SUPABASE_SERVICE_ROLE_KEY.' },
          { status: 401 }
        );
      }
    }

    // Parse form data
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded. Please include a "file" field in your form-data.' },
        { status: 400 }
      );
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json(
        { error: 'Invalid file type. Only PDF documents are supported.' },
        { status: 400 }
      );
    }

    // 1. Save file to Supabase Storage bucket 'pdfs'
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileExtension = file.name.split('.').pop() || 'pdf';
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storagePath = `${userId}/${Date.now()}_${sanitizedFileName}`;

    const { error: uploadError } = await client.storage
      .from('pdfs')
      .upload(storagePath, buffer, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) {
      console.error('Supabase Storage Upload Error:', uploadError);
      return NextResponse.json(
        { error: `Failed to upload file to storage: ${uploadError.message}` },
        { status: 500 }
      );
    }

    // Insert record into `documents` table
    const { data: document, error: docInsertError } = await client
      .from('documents')
      .insert({
        user_id: userId,
        name: file.name,
        file_path: storagePath,
      })
      .select('id, name, file_path, created_at')
      .single();

    if (docInsertError || !document) {
      console.error('Database Document Insert Error:', docInsertError);
      return NextResponse.json(
        { error: `Failed to record document metadata: ${docInsertError?.message}` },
        { status: 500 }
      );
    }

    // 2. Extract raw text using pdf-parse
    let rawText = '';
    try {
      const pdfData = await pdfParse(buffer);
      rawText = pdfData.text || '';
    } catch (parseError: any) {
      console.error('PDF Parsing Error:', parseError);
      return NextResponse.json(
        { error: `Failed to parse text from PDF: ${parseError?.message || parseError}` },
        { status: 422 }
      );
    }

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: 'Extracted PDF text is empty or unreadable.' },
        { status: 422 }
      );
    }

    // 3. Chunk text into ~800 character blocks with a 100 character overlap
    const chunks = chunkText(rawText, 800, 100);

    if (chunks.length === 0) {
      return NextResponse.json(
        { error: 'No valid text chunks could be generated from the document.' },
        { status: 422 }
      );
    }

    // 4. Generate embeddings for each chunk using OpenAI text-embedding-3-small
    const embeddings = await generateEmbeddings(chunks);

    // 5. Insert chunks and embeddings into document_chunks table in Supabase
    const chunkRecords = chunks.map((content, index) => ({
      document_id: document.id,
      content,
      embedding: embeddings[index],
    }));

    const { error: chunksInsertError } = await client
      .from('document_chunks')
      .insert(chunkRecords);

    if (chunksInsertError) {
      console.error('Document Chunks Insert Error:', chunksInsertError);
      return NextResponse.json(
        { error: `Failed to save document chunks: ${chunksInsertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        document: {
          id: document.id,
          name: document.name,
          filePath: document.file_path,
          createdAt: document.created_at,
          totalChunks: chunks.length,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Unhandled PDF Upload Route Error:', error);
    return NextResponse.json(
      { error: error?.message || 'An unexpected error occurred during processing.' },
      { status: 500 }
    );
  }
}
