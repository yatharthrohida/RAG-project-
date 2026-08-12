/**
 * Splits raw text into chunks of specified target character size with overlap.
 * 
 * @param text The input raw text extracted from PDF
 * @param chunkSize Target size of each chunk in characters (default: 800)
 * @param overlap Overlap size between adjacent chunks in characters (default: 100)
 * @returns Array of text chunk strings
 */
export function chunkText(
  text: string,
  chunkSize: number = 800,
  overlap: number = 100
): string[] {
  // Clean & normalize newlines
  const cleanedText = text.replace(/\r\n/g, '\n').trim();
  if (!cleanedText) return [];

  const chunks: string[] = [];
  let startIndex = 0;
  const step = Math.max(1, chunkSize - overlap);

  while (startIndex < cleanedText.length) {
    const endIndex = Math.min(startIndex + chunkSize, cleanedText.length);
    const chunk = cleanedText.substring(startIndex, endIndex).trim();

    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    if (endIndex === cleanedText.length) break;
    startIndex += step;
  }

  return chunks;
}
