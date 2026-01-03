import os
import time
from langchain_community.document_loaders import CSVLoader
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma

# Disable Telemetry to stop warnings
os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["CHROMA_TELEMETRY_IMPL"] = "false"

def build_db():
    print("--- Starting Vector DB Builder ---")
    
    # 1. Load Data
    print("Loading RAG Data from CSV...")
    loader = CSVLoader(file_path="data/final_rag_data.csv", source_column="text_description")
    documents = loader.load()
    total_docs = len(documents)
    print(f"Found {total_docs} records.")

    # 2. Initialize Embeddings
    print("Initializing Embedding Model...")
    embedding_function = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

    # 3. Batch Processing Logic
    # Chroma can't take >41k at once. We'll do 40k chunks.
    BATCH_SIZE = 40000 
    persist_dir = "./chroma_db"
    
    print(f"Building Database in batches of {BATCH_SIZE}...")
    
    # Create the DB instance first (empty)
    db = Chroma(
        persist_directory=persist_dir, 
        embedding_function=embedding_function
    )

    # Loop through data in chunks
    for i in range(0, total_docs, BATCH_SIZE):
        batch = documents[i : i + BATCH_SIZE]
        print(f"Processing batch {i} to {i + len(batch)}...")
        
        # Add this batch to the DB
        db.add_documents(batch)
        
        # Small pause to let CPU cool down/prevent locks
        time.sleep(1)

    print("--- SUCCESS: Database built successfully! ---")

if __name__ == "__main__":
    build_db()