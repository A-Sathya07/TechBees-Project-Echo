from flask import Blueprint, request, jsonify

from config import supabase
from database.queries import get_user_by_id

from rag.embeddings import embed_query
from rag.retriever import search_chunks
from rag.generator import generate_answer

chat_bp = Blueprint("chat", __name__)

@chat_bp.route("/api/chat", methods=["POST", "OPTIONS"])
def chat():
    # 1. Handle CORS Preflight
    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    # 2. Get Question and User ID from React
    data = request.get_json() or {}
    question = data.get("question", "").strip()
    
    # Get the user_id from the body (React sends this)
    user_id = data.get("user_id") or request.headers.get("user_id")

    if not question:
        return jsonify({"error": "Question is required"}), 400
    
    if not user_id:
        return jsonify({"error": "User authentication required"}), 401

    try:
        # 3. Verify User
        user = get_user_by_id(user_id)
        if not user:
            return jsonify({"error": "User profile not found"}), 404

        print(f"\n========== CHAT REQUEST ==========")
        print("USER ID:", user_id)
        print("QUESTION:", question)

        # 4. Embed the question
        query_embedding = embed_query(question)

        # 5. Search Supabase for top 5 relevant chunks
        chunks = search_chunks(query_embedding, top_k=5)
        
        print("CHUNKS FOUND:", len(chunks))

        # 6. No chunks found fallback
        if not chunks:
            return jsonify({
                "success": True,
                "question": question,
                "answer": "I couldn't find that information in your organization's documents.",
                "chunks_found": 0
            }), 200

        # 7. Combine chunks into context
        context = "\n\n---\n\n".join(
            f"Source: {c['metadata'].get('source', 'Unknown')} (Page {c['metadata'].get('page', 1)})\n{c['chunk_text']}"
            for c in chunks
        )

        # 8. Generate Answer via Adaption
        answer = generate_answer(question, context)

        print("GENERATED ANSWER:", answer[:150] + "...")
        print("==================================")

        # 9. Format Sources for React
        sources = [
            {
                "source": c["metadata"].get("source", "Unknown"),
                "page": c["metadata"].get("page", 1),
                "similarity": round(c.get("similarity", 0), 2)
            } for c in chunks
        ]

        # 10. Return success
        return jsonify({
            "success": True,
            "question": question,
            "answer": answer,
            "chunks_found": len(chunks),
            "sources": sources
        }), 200

    except Exception as e:
        print("CHAT ERROR:", repr(e))
        return jsonify({"error": "Unable to process chat request"}), 500