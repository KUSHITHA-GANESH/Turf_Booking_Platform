/**
 * Client-side interface to the RAG knowledge base.
 * RAG search typically runs on the server to keep API keys secure,
 * but this service provides a clean frontend wrapper.
 */
export async function queryRAGContext(message) {
  try {
    const response = await fetch('/api/rag', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });
    
    if (response.ok) {
      const data = await response.json();
      return data.context;
    }
  } catch (error) {
    console.error('Error querying RAG context:', error);
  }
  return '';
}
