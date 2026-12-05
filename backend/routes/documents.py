import uuid
from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify
from flask import session
from config import supabase
from database.upload import upload_document
from rag.parser import extract_text_from_pdf

documents_bp = Blueprint("documents", __name__)

ALLOWED_EXTENSIONS = {"pdf"}


@documents_bp.route("/api/documents/activity", methods=["GET", "OPTIONS"])
def upload_activity():
    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    authorization = request.headers.get("Authorization", "")
    token = authorization[7:].strip() if authorization.lower().startswith("bearer ") else ""
    if not token:
        return jsonify({"error": "Sign in to view upload activity"}), 401

    try:
        auth_response = supabase.auth.get_user(token)
        auth_user = auth_response.user
        if not auth_user:
            return jsonify({"error": "Sign in to view upload activity"}), 401

        cutoff = datetime.now(timezone.utc) - timedelta(days=370)
        response = (
            supabase.table("documents")
            .select("id,title,source_date,source_url")
            .eq("uploaded_by", auth_user.id)
            .gte("source_date", cutoff.isoformat())
            .order("source_date", desc=True)
            .limit(1000)
            .execute()
        )

        return jsonify({"uploads": response.data or []}), 200
    except Exception as error:
        print("UPLOAD ACTIVITY ERROR:", repr(error))
        return jsonify({"error": "Unable to load upload activity"}), 500


@documents_bp.route("/api/documents/upload", methods=["POST", "OPTIONS"])
def upload():
    # 1. Handle CORS Preflight
    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    # 2. Get the list of files
    files = request.files.getlist("files")
    
    if not files or not files[0].filename:
        return jsonify({"error": "No files uploaded or file key is incorrect. Ensure key is 'files'"}), 400

    # 3. Get user_id from headers
    user_id = request.form.get("user_id") 
    print(user_id)

    if not user_id:
        return jsonify({"error": "Missing user authentication (user_id)"}), 401

    processed_documents = []

    for file in files:
        # Ignore empty file inputs in the array
        if file.filename == '':
            continue

        filename = file.filename
        extension = filename.rsplit(".", 1)[-1].lower()
        
        if extension not in ALLOWED_EXTENSIONS:
            return jsonify({"error": f"File {filename} is not supported. Only PDFs allowed"}), 400
            
        try:
            file_bytes = file.read()
            if not file_bytes:
                return jsonify({"error": f"File {filename} is empty"}), 400
                
            pages = extract_text_from_pdf(file_bytes)
            if not pages:
                return jsonify({"error": f"No readable text found in {filename}"}), 400

            # Extract the actual string from each page dictionary
            extracted_text = " ".join([page["text"] for page in pages])

            # Call the Supabase upload function
            upload_result = upload_document(
                file_bytes=file_bytes, 
                user_id=user_id, 
                filename=filename, 
                content_type=file.content_type,
                extracted_text=extracted_text
            )

            if upload_result.get("status") == "error":
                status_code = 403 if "Unauthorized" in upload_result.get("message") else 500
                return jsonify({"error": upload_result.get("message")}), status_code

            # Append to list ONLY if successful
            processed_documents.append({
                "filename": filename,
                "document_id": upload_result.get("document_id"),
                "source_date": upload_result.get("source_date"),
                "source_url": upload_result.get("file_url"),
            })

        except Exception as e:
            print(f"ERROR parsing {filename}:", repr(e))
            return jsonify({"error": f"Unable to process {filename}"}), 400

    # Return success AFTER the loop finishes
    return jsonify({
        "message": "All files processed successfully",
        "documents": processed_documents
    }), 200
