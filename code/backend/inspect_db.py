from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

# 1. Setup
DB_PATH = "./chroma_db"
embedding_function = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# 2. Load Database
db = Chroma(persist_directory=DB_PATH, embedding_function=embedding_function)

# 3. Check Total Count
print(f"📊 Total Documents in DB: {db._collection.count()}")

# 4. Peek at a few examples
print("\n--- 🔍 SAMPLE: HOTEL DATA ---")
# Search for ANY hotel to see format
results = db.similarity_search("hotel", k=2)
for i, doc in enumerate(results):
    print(f"\n[Result {i+1}]")
    print(f"📄 Content: {doc.page_content[:200]}...") # Show first 200 chars
    print(f"🏷️  Metadata: {doc.metadata}")

print("\n--- 🔍 SAMPLE: TRAIN ROUTE DATA ---")
# Search for a specific route to see if aggregation worked
results = db.similarity_search("Trains from Mumbai", k=1)
for i, doc in enumerate(results):
    print(f"\n[Result {i+1}]")
    print(f"📄 Content: {doc.page_content[:300]}...") # Show first 300 chars
    print(f"🏷️  Metadata: {doc.metadata}")