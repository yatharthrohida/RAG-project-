import OpenAI from 'openai';

/**
 * Returns an instance of the OpenAI client.
 * Uses a fallback dummy key during build time if environment variables are not set.
 */
export function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY || 'dummy-key-for-build';
  return new OpenAI({ apiKey });
}

/**
 * Generates vector embeddings using OpenAI's text-embedding-3-small model.
 * 
 * @param texts Array of string chunks to embed
 * @returns Array of 1536-dimensional vector embedding arrays
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (!texts || texts.length === 0) return [];

  const openai = getOpenAIClient();
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts,
  });

  return response.data.map((item) => item.embedding);
}
