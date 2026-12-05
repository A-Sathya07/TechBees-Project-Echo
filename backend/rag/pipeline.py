from pathlib import Path

from .parser import extract_text_from_pdf
from .chunker import chunk_pages
from .embeddings import create_embeddings, embed_query
from .retriever import store_chunks, search_chunks
from .generator import generate_answer 

def ingest_pdf(file_bytes: bytes, filename: str, document_id: str):
    """
    Takes PDF bytes, extracts text, chunks it, creates embeddings, 
    and stores it in the Supabase document_chunks table.
    """
    # [1] Parse
    print(f"[1/4] Parsing PDF: {filename}")
    pages = extract_text_from_pdf(file_bytes)
    print(f"      Extracted {len(pages)} pages")
    
    if not pages:
        return {"success": False, "error": "No text found in PDF"}

    # [2] Chunk
    print("[2/4] Chunking text...")
    # Pass the list of page dicts directly to the chunker
    chunks = chunk_pages(pages)
    
    # Add the filename to each chunk's metadata for later retrieval
    for chunk in chunks:
        chunk["source"] = filename
        
    print(f"      Created {len(chunks)} chunks")

    if not chunks:
        return {"success": False, "error": "No chunks created"}

    # [3] Embed
    print("[3/4] Generating embeddings...")
    chunks = create_embeddings(chunks)
    print("      ✅ Embeddings generated")

    # [4] Store
    print("[4/4] Storing in vector DB...")
    try:
        store_chunks(chunks, document_id=document_id)
    except Exception as e:
        print(f"      ❌ DB Insert Error: {e}")
        return {"success": False, "error": str(e)}
        
    print(f"✅ Ingested {len(chunks)} chunks from {filename}")

    return {
        "success": True,
        "chunks": len(chunks)
    }

def query(question: str, top_k: int = 5):
    """
    Takes a user question, embeds it, searches Supabase for relevant chunks,
    and generates an answer using the LLM.
    """
    print(f"[1/3] Embedding question: {question}")
    q_vec = embed_query(question)

    print(f"[2/3] Retrieving top {top_k} chunks...")
    results = search_chunks(q_vec, top_k=top_k)

    if not results:
        return {"answer": "No relevant documents found.", "sources": []}

    print("[3/3] Generating answer...")
    
    # Combine the chunks into a single context string
    context = "\n\n".join([r["chunk_text"] for r in results])
    
    # Generate the answer
    answer = generate_answer(question, context)

    # Format sources for the frontend
    sources = []
    for r in results:
        metadata = r.get("metadata") or {}
        sources.append({
            "source": metadata.get("source", "Unknown Document"),
            "page": metadata.get("page", 1)
        })

    return {
        "answer": answer,
        "sources": sources
    }