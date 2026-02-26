/* vectorstore/sdnbvc_vectors.json
   Pre-built knowledge base for SDNBVC RAG Chatbot.
   
   NOTE: This file contains TEXT only (no real embeddings) as a fallback.
   Real embeddings require running: node rag/embed.js (with a valid OPENAI_API_KEY)
   
   The backend will use keyword-based fallback search if embeddings are absent.
   Replace with real embeddings after running: node rag/scraper.js && node rag/embed.js
*/
