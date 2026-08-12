import { NextRequest } from 'next/server';
import { streamText } from 'ai';
import { createSupabaseClient } from '@/lib/supabase/server';
import { generateEmbeddings } from '@/lib/openai';

export async function POST(req: NextRequest) {
  try {
    const { messages, documentId } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Messages array is required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Extract user's latest query
    const lastUserMessage = messages[messages.length - 1];
    const userQuery =
      typeof lastUserMessage.content === 'string'
        ? lastUserMessage.content
        : JSON.stringify(lastUserMessage.content);

    // 1. Generate an embedding for the user message
    const embeddings = await generateEmbeddings([userQuery]);
    const queryEmbedding = embeddings[0];

    // 2. Call the match_document_chunks Supabase function to get relevant context
    const authHeader = req.headers.get('authorization');
    let supabase = createSupabaseClient(authHeader);

    let matchedChunks: any[] | null = null;
    const { data, error: rpcError } = await supabase.rpc(
      'match_document_chunks',
      {
        query_embedding: queryEmbedding,
        match_threshold: 0.1,
        target_document_id: documentId || null,
      }
    );

    matchedChunks = data;

    if (rpcError) {
      try {
        const { createSupabaseAdminClient } = await import('@/lib/supabase/server');
        const adminClient = createSupabaseAdminClient();
        const { data: adminChunks } = await adminClient.rpc(
          'match_document_chunks',
          {
            query_embedding: queryEmbedding,
            match_threshold: 0.1,
            target_document_id: documentId || null,
          }
        );
        matchedChunks = adminChunks;
      } catch {
        console.error('Error invoking match_document_chunks RPC:', rpcError);
      }
    }

    // 3. Inject retrieved chunks into the system prompt
    const contextText =
      matchedChunks && matchedChunks.length > 0
        ? matchedChunks
            .map(
              (chunk: { content: string; similarity: number }, index: number) =>
                `[Chunk ${index + 1} (Similarity: ${(chunk.similarity * 100).toFixed(1)}%)]:\n${chunk.content}`
            )
            .join('\n\n')
        : 'No relevant document context found.';

    const systemPrompt = `You are an intelligent RAG document chat assistant. Your goal is to answer the user's question accurately using the document context provided below.

Rules:
- Base your answer primarily on the provided DOCUMENT CONTEXT.
- If the context contains sufficient information, provide a detailed and concise answer.
- If the context does not contain enough information to answer the question, state that clearly while providing any general knowledge if helpful.
- Maintain a clear, professional, and helpful tone.

DOCUMENT CONTEXT:
${contextText}`;

    // 4. Stream the OpenAI gpt-4o-mini response back to the client using toDataStreamResponse()
    const { createOpenAI } = await import('@ai-sdk/openai');
    const customOpenAI = createOpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'dummy-key-for-build',
    });

    const result = await streamText({
      model: customOpenAI('gpt-4o-mini') as any,
      system: systemPrompt,
      messages,
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('Unhandled Chat API Route Error:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Internal Server Error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
