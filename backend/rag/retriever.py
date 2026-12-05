from config import supabase

def store_chunks(chunks, document_id):
    rows = []
    for i, chunk in enumerate(chunks):
        rows.append({
            "document_id": document_id,
            "chunk_index": i,
            "chunk_text": chunk["text"],
            "embedding": chunk["embedding"],
            "metadata": {
                "source": chunk.get("source", ""), 
                "page": chunk.get("page", 1)
            }
        })

    # Insert all chunks at once
    response = supabase.table("document_chunks").insert(rows).execute()
    return response.data

def search_chunks(query_embedding, top_k=5):
    response = (
        supabase
        .rpc(
            "match_document_chunks",
            {
                "query_embedding": query_embedding,
                "match_count": top_k
            }
        )
        .execute()
    )
    
    chunks = response.data or []
    print(f"Retrieved {len(chunks)} chunks.")
    return chunks