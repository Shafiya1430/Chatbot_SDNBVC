"""
rag/query_embed.py — Runtime query embedding helper
Called by Node.js search.js via child_process for real-time query encoding.

Usage (from Node.js):
  python rag/query_embed.py "What courses does SDNBVC offer?"

Output: JSON array of floats (embedding vector) printed to stdout
"""

import sys
import json

def main():
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'No query provided'}), file=sys.stderr)
        sys.exit(1)

    query = ' '.join(sys.argv[1:]).strip()

    try:
        from sentence_transformers import SentenceTransformer
        model = SentenceTransformer('all-MiniLM-L6-v2')
        # Encode and convert to list manually (avoids ValueError in some environments)
        embedding_arr = model.encode(query)
        embedding = embedding_arr.tolist()
        # Output ONLY the JSON array to stdout (Node.js will parse this)
        print(json.dumps(embedding))
    except ImportError:
        # Fallback: return null so Node.js uses keyword search
        print(json.dumps(None))
    except Exception as e:
        print(json.dumps(None))
        print(f'[ERROR] query_embed: {e}', file=sys.stderr)

if __name__ == '__main__':
    main()
