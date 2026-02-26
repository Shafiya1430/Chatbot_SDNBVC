// rag/search.js — RAG Retrieval Engine for SDNBVC Chatbot
// Embeds query via Python (sentence-transformers), computes cosine similarity,
// returns top-K chunks. Falls back to keyword search if embeddings unavailable.

'use strict';

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const VECTOR_STORE_PATH = path.join(__dirname, '../vectorstore/sdnbvc_vectors.json');
const QUERY_EMBED_SCRIPT = path.join(__dirname, 'query_embed.py');

// ── Load Vector Store ────────────────────────────────────────────────────────
let _store = null;
let _storeLoadedAt = 0;

function loadVectorStore() {
  try {
    if (!fs.existsSync(VECTOR_STORE_PATH)) return [];
    // Reload at most once per 5 minutes (in case embed.py is re-run)
    const now = Date.now();
    if (_store && now - _storeLoadedAt < 5 * 60 * 1000) return _store;

    const raw = fs.readFileSync(VECTOR_STORE_PATH, 'utf8');
    _store = JSON.parse(raw);
    _storeLoadedAt = now;

    const hasEmbeddings = _store.length > 0 && Array.isArray(_store[0].embedding);
    if (hasEmbeddings) {
      console.log(`[RAG] Vector store loaded: ${_store.length} chunks with embeddings ✓`);
    } else {
      console.log(`[RAG] Vector store has no embeddings — keyword fallback active`);
    }
    return _store;
  } catch (e) {
    console.warn('[RAG] Could not load vector store:', e.message);
    return [];
  }
}

// ── Cosine Similarity ────────────────────────────────────────────────────────
function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

// ── Embed Query via Python ───────────────────────────────────────────────────
function embedQuery(query) {
  return new Promise((resolve) => {
    const python = process.platform === 'win32' ? 'python' : 'python3';

    execFile(
      python,
      [QUERY_EMBED_SCRIPT, query],
      { timeout: 30000, maxBuffer: 10 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          console.warn('[RAG] Python embed failed:', err.message);
          if (stderr) console.warn('[RAG] Python stderr:', stderr);
          resolve(null);
          return;
        }
        try {
          const result = JSON.parse(stdout.trim());
          if (!Array.isArray(result)) {
            resolve(null);
          } else {
            resolve(result);
          }
        } catch (parseErr) {
          console.warn('[RAG] Failed to parse embedding output:', parseErr.message);
          if (stdout) console.warn('[RAG] Python stdout was:', stdout);
          resolve(null);
        }
      }
    );
  });
}

// ── Vector Search ─────────────────────────────────────────────────────────────
async function vectorSearch(query, topK = 3) {
  const store = loadVectorStore();
  if (!store || store.length === 0) return [];

  const hasEmbeddings = Array.isArray(store[0].embedding);
  if (!hasEmbeddings) return [];

  const queryEmbedding = await embedQuery(query);
  if (!queryEmbedding) return [];

  // Score all chunks
  const scored = store.map(chunk => ({
    ...chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding),
  }));

  // Sort descending, take top-K above lower threshold for better specificity
  const results = scored
    .filter(c => c.score > 0.10)  // Even lower threshold to fetch all relevant data
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(topK, 6))  // Always get at least 6 results for comprehensive answers
    .map(({ embedding, ...rest }) => rest); // strip embedding from response

  return results;
}

// ── Keyword Fallback ──────────────────────────────────────────────────────────
const { KNOWLEDGE_BASE } = require('../vectorstore/knowledge_base');

function keywordSearch(query, topK = 3) {
  const qLower = query.toLowerCase();
  const queryWords = qLower
    .split(/\s+/)
    .filter(w => w.length > 2 && !['the', 'and', 'for', 'are', 'what', 'how', 'when', 'where', 'who', 'is', 'in', 'at', 'of', 'to', 'do', 'can', 'will'].includes(w));

  if (queryWords.length === 0) return KNOWLEDGE_BASE.slice(0, topK);

  const scored = KNOWLEDGE_BASE.map(entry => {
    const textLower = (entry.text || '').toLowerCase();
    let score = 0;

    for (const word of queryWords) {
      const matches = (textLower.match(new RegExp(word, 'g')) || []).length;
      score += matches;
      if (textLower.includes(word)) score += 3; // increased bonus for exact match

      // Extra boost for program/criteria-specific queries
      if (/^[a-z]\.[a-z]/i.test(word) || /criteria|eligibility|admission|fee/.test(word)) {
        score += 5;
      }
    }
    return { ...entry, score };
  });

  return scored
    .filter(c => c.score > 0)  // Removed minimum threshold
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

// ── Main Search ────────────────────────────────────────────────────────────────
async function search(query, topK = 3) {
  // Increase topK for comprehensive results
  const expandedK = Math.max(topK, 6);

  try {
    // 1. Try vector search first (higher confidence)
    const vectorResults = await vectorSearch(query, expandedK + 2);  // Get more results from vector search
    if (vectorResults.length >= 2) {
      console.log(`[RAG] Vector search: ${vectorResults.length} results (scores: ${vectorResults.map(r => r.score?.toFixed(3)).join(', ')})`);
      return vectorResults.slice(0, expandedK);
    }
  } catch (e) {
    console.warn('[RAG] Vector search error, falling back to keyword:', e.message);
  }

  // 2. Keyword fallback (or supplement if vector results were few)
  const keywordResults = keywordSearch(query, expandedK + 2);
  console.log(`[RAG] Using keyword search: ${keywordResults.length} results`);
  return keywordResults.slice(0, expandedK);
}

module.exports = { search, loadVectorStore, cosineSimilarity, keywordSearch };
