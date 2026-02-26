import traceback
import sys
try:
    from sentence_transformers import SentenceTransformer
    print("Attempting to load model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Success!")
except Exception as e:
    print(f"\n[EXCEPTION CAUGHT] {type(e).__name__}: {e}")
    traceback.print_exc()
