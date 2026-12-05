import uuid
from flask import Blueprint, request, jsonify

from config import supabase
from database.upload import upload_document
from rag.parser import extract_text_from_pdf

documents_bp = Blueprint("documents", __name__)

ALLOWED_EXTENSIONS = {"pdf"}

@documents_bp.route("/api/documents/upload", methods=["POST"])
def upload():
    # 1. Get the list of files
    files = request.files.getlist("files")
    
    # 2. Safe check: Ensure list isn't empty AND the first file has a real name
    if not files or not files[0].filename:
        return jsonify({"error": "No files uploaded or file key is incorrect. Ensure key is 'files'"}), 400

    user_id = request.headers.get("user_id") or request.form.get("user_id")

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

            extracted_text = " ".join(pages)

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

            processed_documents.append({
                "filename": filename,
                "document_id": upload_result.get("document_id")
            })

        except Exception as e:
            print(f"ERROR parsing {filename}:", repr(e))
            return jsonify({"error": f"Unable to process {filename}"}), 400

    return jsonify({
        "message": "All files processed successfully",
        "documents": processed_documents
    }), 200