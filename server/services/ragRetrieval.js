import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const KNOWLEDGE_DIR = path.join(__dirname, '../data/knowledge');

// Helper to chunk markdown files into readable sections
function getChunks() {
  const files = ['turf_info.md', 'pricing.md', 'tournaments.md', 'faq.md'];
  const chunks = [];

  for (const file of files) {
    const filePath = path.join(KNOWLEDGE_DIR, file);
    if (!fs.existsSync(filePath)) {
      console.warn(`Knowledge file not found: ${filePath}`);
      continue;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Split by headings or Q: patterns first, otherwise split by double newline
    const sections = content.split(/(?=\n#+\s)|(?=\nQ:)/g);
    
    let currentHeader = '';
    for (const section of sections) {
      const trimmed = section.trim();
      if (!trimmed) continue;

      // Extract header if there is one
      const headerMatch = trimmed.match(/^#+\s+(.+)$/m);
      if (headerMatch) {
        currentHeader = headerMatch[0];
      }

      chunks.push({
        document: file,
        header: currentHeader,
        text: trimmed,
        fullText: currentHeader && !trimmed.startsWith('#') ? `${currentHeader}\n${trimmed}` : trimmed
      });
    }
  }

  // If no chunks were created, fallback to split by double newlines
  if (chunks.length === 0) {
    for (const file of files) {
      const filePath = path.join(KNOWLEDGE_DIR, file);
      if (!fs.existsSync(filePath)) continue;
      const content = fs.readFileSync(filePath, 'utf-8');
      const paragraphs = content.split(/\n\n+/);
      for (const p of paragraphs) {
        const trimmed = p.trim();
        if (trimmed) {
          chunks.push({
            document: file,
            header: '',
            text: trimmed,
            fullText: trimmed
          });
        }
      }
    }
  }

  return chunks;
}

// Tokenize and clean text for local matching fallback
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2);
}

// Local Jaccard/TF-IDF similarity calculation
function calculateSimilarity(query, chunkText) {
  const queryTokens = new Set(tokenize(query));
  const chunkTokens = tokenize(chunkText);
  if (queryTokens.size === 0 || chunkTokens.length === 0) return 0;

  let matches = 0;
  for (const token of chunkTokens) {
    if (queryTokens.has(token)) {
      matches++;
    }
  }

  const uniqueChunkTokens = new Set(chunkTokens);
  let unionSize = queryTokens.size;
  for (const token of uniqueChunkTokens) {
    if (!queryTokens.has(token)) {
      unionSize++;
    }
  }
  return matches / unionSize;
}

// Dot product for vector cosine similarity
function dotProduct(vecA, vecB) {
  let product = 0;
  for (let i = 0; i < vecA.length; i++) {
    product += vecA[i] * vecB[i];
  }
  return product;
}

// Vector magnitude
function magnitude(vec) {
  let sum = 0;
  for (let i = 0; i < vec.length; i++) {
    sum += vec[i] * vec[i];
  }
  return Math.sqrt(sum);
}

// Cosine similarity between two vectors
function cosineSimilarity(vecA, vecB) {
  const magA = magnitude(vecA);
  const magB = magnitude(vecB);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct(vecA, vecB) / (magA * magB);
}

// In-memory embeddings cache for knowledge chunks to prevent re-computing on every message
let cachedChunksWithEmbeddings = null;

export async function retrieveRelevantContext(query) {
  const chunks = getChunks();
  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey && geminiKey !== 'MY_GEMINI_API_KEY') {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      
      // Compute chunk embeddings if not cached
      if (!cachedChunksWithEmbeddings) {
        console.log("Generating RAG embeddings using Gemini API...");
        const chunksWithEmbeddings = [];
        
        // Batch generate embeddings
        for (const chunk of chunks) {
          try {
            const response = await ai.models.embedContent({
              model: 'text-embedding-004',
              contents: chunk.fullText,
            });
            
            if (response && response.embedding && response.embedding.values) {
              chunksWithEmbeddings.push({
                ...chunk,
                vector: response.embedding.values
              });
            }
          } catch (err) {
            console.error(`Error embedding chunk from ${chunk.document}:`, err.message);
          }
        }
        cachedChunksWithEmbeddings = chunksWithEmbeddings;
      }

      if (cachedChunksWithEmbeddings && cachedChunksWithEmbeddings.length > 0) {
        // Embed the query
        const queryResponse = await ai.models.embedContent({
          model: 'text-embedding-004',
          contents: query,
        });

        if (queryResponse && queryResponse.embedding && queryResponse.embedding.values) {
          const queryVector = queryResponse.embedding.values;

          const scored = cachedChunksWithEmbeddings.map(chunk => {
            const similarity = cosineSimilarity(queryVector, chunk.vector);
            return { ...chunk, score: similarity };
          });

          // Sort descending and filter
          scored.sort((a, b) => b.score - a.score);
          const topChunks = scored.slice(0, 3).filter(c => c.score > 0.35); // Cosine similarity threshold for text-embedding-004 is typically around 0.35 - 0.5

          if (topChunks.length > 0) {
            console.log(`RAG: Retrieved ${topChunks.length} chunks via Gemini embeddings.`);
            return topChunks.map(c => `[Context from ${c.document}]\n${c.text}`).join('\n\n');
          }
        }
      }
    } catch (error) {
      console.warn("RAG: Error using Gemini embeddings, falling back to local TF-IDF similarity:", error.message);
    }
  }

  // Fallback local TF-IDF term-overlap retrieval
  console.log("RAG: Performing local keyword similarity search...");
  const scored = chunks.map(chunk => {
    const score = calculateSimilarity(query, chunk.fullText);
    return { ...chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topChunks = scored.slice(0, 3).filter(c => c.score > 0.01);

  if (topChunks.length === 0) {
    return "No relevant turf info found in the local knowledge base.";
  }

  return topChunks.map(c => `[Context from ${c.document}]\n${c.text}`).join('\n\n');
}
