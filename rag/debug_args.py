import traceback
from sentence_transformers import SentenceTransformer
import sys

model_name = 'all-MiniLM-L6-v2'

try:
    print(f"Loading {model_name}...")
    model = SentenceTransformer(model_name)
    texts = ["Test one.", "Test two."]
    
    print("\nAttempt 1: batch_size=32")
    model.encode(texts, batch_size=32)
    print("Success 1")
    
    print("\nAttempt 2: show_progress_bar=True")
    model.encode(texts, show_progress_bar=True)
    print("Success 2")
    
    print("\nAttempt 3: convert_to_list=True")
    model.encode(texts, convert_to_list=True)
    print("Success 3")
    
    print("\nAttempt 4: All combined")
    model.encode(texts, batch_size=32, show_progress_bar=True, convert_to_list=True)
    print("Success 4")

except Exception as e:
    print(f"\n[FAILED] {type(e).__name__}: {e}")
    traceback.print_exc()
