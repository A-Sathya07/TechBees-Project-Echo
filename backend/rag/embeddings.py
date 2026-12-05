from sentence_transformers import SentenceTransformer

# Ensure this is the only place the model is loaded
model = SentenceTransformer("all-MiniLM-L6-v2")

def create_embeddings(chunks):
    print("🚨 USING NEW EMBEDDINGS FUNCTION 🚨")
    
    # Force extraction of ONLY the string text
    texts = []
    for chunk in chunks:
        texts.append(str(chunk["text"]))
        
    print(f"DEBUG - First text to encode: {texts[0][:50]}...")
    print(f"DEBUG - Data type being passed to model: {type(texts)} / {type(texts[0])}")

    embeddings = model.encode(
        texts,
        normalize_embeddings=True
    )

    for chunk, embedding in zip(chunks, embeddings):
        chunk["embedding"] = embedding.tolist()

    return chunks

def embed_query(query):
    embedding = model.encode(
        str(query),
        normalize_embeddings=True
    )
    return embedding.tolist()