from sentence_transformers import SentenceTransformer

# Global variable to store the model
_model = None

def get_model():
    global _model
    if _model is None:
        print("Loading embedding model...")
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model

def create_embeddings(chunks):
    model = get_model()
    texts = [chunk["text"] for chunk in chunks]
    embeddings = model.encode(texts, normalize_embeddings=True)
    
    for chunk, embedding in zip(chunks, embeddings):
        chunk["embedding"] = embedding.tolist()
    return chunks

def embed_query(query):
    model = get_model()
    embedding = model.encode(query, normalize_embeddings=True)
    return embedding.tolist()