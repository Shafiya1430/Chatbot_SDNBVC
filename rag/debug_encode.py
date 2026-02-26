import traceback
from sentence_transformers import SentenceTransformer
try:
    print("Loading model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Encoding sample...")
    texts = ["This is a test."]
    # Try with NO extra arguments first
    embeddings = model.encode(texts)
    print("Success with no args!")
    
    # Try with specific args
    embeddings = model.encode(texts, convert_to_numpy=True)
    print("Success with convert_to_numpy!")
    
except Exception as e:
    import traceback
    print(f"\n[EXCEPTION] {type(e).__name__}: {e}")
    traceback.print_exc()
