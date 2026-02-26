"""
rag/embed.py — Local embedding generator for SDNBVC RAG system
Uses: sentence-transformers (all-MiniLM-L6-v2) — free, runs locally

Requirements:
  pip install sentence-transformers

Usage:
  python rag/embed.py
"""

import os
import json
import re
import sys

try:
    from sentence_transformers import SentenceTransformer
except ImportError:
    print("[ERROR] sentence-transformers not installed.")
    print("       Run: pip install sentence-transformers")
    sys.exit(1)

# ── Config ─────────────────────────────────────────────────────────────────────
RAW_DIR        = os.path.join(os.path.dirname(__file__), '..', 'vectorstore', 'raw')
OUTPUT_PATH    = os.path.join(os.path.dirname(__file__), '..', 'vectorstore', 'sdnbvc_vectors.json')
MODEL_NAME     = 'all-MiniLM-L6-v2'
CHUNK_TOKENS   = 600   # approximate token count per chunk
OVERLAP_TOKENS = 100   # token overlap between chunks

# ── Helpers ────────────────────────────────────────────────────────────────────

def approx_token_count(text: str) -> int:
    """Rough token estimate: ~4 chars per token."""
    return max(1, len(text) // 4)


def chunk_text(text: str, url: str, chunk_size: int = CHUNK_TOKENS, overlap: int = OVERLAP_TOKENS):
    """
    Split text into overlapping chunks.
    chunk_size and overlap are measured in approximate tokens.
    """
    # Split into sentences/paragraphs
    sentences = re.split(r'(?<=[.!?])\s+|\n{2,}', text.strip())
    sentences = [s.strip() for s in sentences if len(s.strip()) > 20]

    chunks = []
    current_chunk = []
    current_tokens = 0
    chunk_index = 0

    for sentence in sentences:
        sent_tokens = approx_token_count(sentence)

        if current_tokens + sent_tokens > chunk_size and current_chunk:
            # Save current chunk
            chunk_text_str = ' '.join(current_chunk)
            chunks.append({
                'id': f"{url}#chunk{chunk_index}",
                'url': url,
                'text': chunk_text_str,
                'tokens': current_tokens,
            })
            chunk_index += 1

            # Overlap: keep last N tokens worth of sentences
            overlap_chunk = []
            overlap_tokens = 0
            for sent in reversed(current_chunk):
                t = approx_token_count(sent)
                if overlap_tokens + t <= overlap:
                    overlap_chunk.insert(0, sent)
                    overlap_tokens += t
                else:
                    break

            current_chunk = overlap_chunk
            current_tokens = overlap_tokens

        current_chunk.append(sentence)
        current_tokens += sent_tokens

    # Save last chunk
    if current_chunk:
        chunks.append({
            'id': f"{url}#chunk{chunk_index}",
            'url': url,
            'text': ' '.join(current_chunk),
            'tokens': current_tokens,
        })

    return chunks


def load_raw_files():
    """Load all scraped .txt files from vectorstore/raw/"""
    if not os.path.isdir(RAW_DIR):
        print(f"[ERROR] Raw directory not found: {RAW_DIR}")
        print("        Run: node rag/scraper.js first")
        return []

    items = []
    for fname in sorted(os.listdir(RAW_DIR)):
        if not fname.endswith('.txt') or fname.startswith('_'):
            continue
        fpath = os.path.join(RAW_DIR, fname)
        with open(fpath, 'r', encoding='utf-8') as f:
            content = f.read().strip()

        # Extract URL from first line
        url = ''
        lines = content.split('\n', 2)
        if lines[0].startswith('URL:'):
            url = lines[0][4:].strip()
            content = '\n'.join(lines[2:]).strip() if len(lines) > 2 else ''

        if len(content) > 100:
            items.append({'url': url, 'text': content, 'label': fname.replace('.txt', '')})

    return items


def main():
    try:
        print("[INFO] Loading sentence-transformers model:", MODEL_NAME)
        print("       (First run downloads ~90MB — please wait...)\n")

        model = SentenceTransformer(MODEL_NAME)
        print(f"[OK] Model loaded: {MODEL_NAME}\n")

        # Load raw scraped data
        raw_items = load_raw_files()
        if not raw_items:
            print("[WARN] No raw files found. Running with empty knowledge base.")
            raw_items = []

        print(f"[INFO] Loaded {len(raw_items)} scraped page(s) from vectorstore/raw/\n")

        # Chunk all documents
        all_chunks = []
        for item in raw_items:
            chunks = chunk_text(item['text'], item['url'])
            all_chunks.extend(chunks)
            print(f"  [{item['label']}] -> {len(chunks)} chunks")

        print(f"\n[INFO] Total chunks to embed: {len(all_chunks)}")

        if not all_chunks:
            print("[WARN] No chunks generated — saving empty vector store.")
            with open(OUTPUT_PATH, 'w', encoding='utf-8') as f:
                json.dump([], f)
            return

        # Generate embeddings in batch
        print("\n[INFO] Generating embeddings (batch)...")
        texts = [c['text'] for c in all_chunks]
        # Use simpler encode call to avoid ValueError: All keyword arguments must be strings
        embeddings_arr = model.encode(texts, batch_size=32, show_progress_bar=True)
        embeddings = embeddings_arr.tolist()

        # Attach embeddings to chunks
        for chunk, emb in zip(all_chunks, embeddings):
            chunk['embedding'] = emb

        # Save to JSON
        os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
        with open(OUTPUT_PATH, 'w', encoding='utf-8') as f:
            json.dump(all_chunks, f, ensure_ascii=False)

        print(f"\n[OK] Vector store saved: {OUTPUT_PATH}")
        print(f"   Total vectors: {len(all_chunks)}")
        size_mb = os.path.getsize(OUTPUT_PATH) / (1024 * 1024)
        print(f"   File size:     {size_mb:.1f} MB")
        print(f"\n[INFO] Next step: node backend/server.js")
    except Exception as e:
        import traceback
        print(f"\n[FATAL ERROR] {type(e).__name__}: {e}")
        traceback.print_exc()
        sys.exit(1)


if __name__ == '__main__':
    main()
