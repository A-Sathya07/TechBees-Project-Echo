from config import supabase
import time
import json
from datetime import datetime

def upload_document(file_bytes, user_id, filename, content_type, extracted_text):
    try:
        # --- 1. Cross-check if user exists ---
        if not user_id:
            return {"status": "error", "message": "User ID is required"}

        user_check = supabase.table("users").select("id, tenant_id").eq("id", user_id).execute()
        
        if not user_check.data:
            return {"status": "error", "message": "Unauthorized: User does not exist"}

        # Extract tenant_id from the verified user
        tenant_id = user_check.data[0]["tenant_id"]

        # --- 2. Upload to Supabase Storage ---
        unique_id = int(time.time())
        # No safe_user folder, just straight to the unique file name
        storage_path = f"documents/{unique_id}_{filename}" 

        supabase.storage.from_("documents").upload(
            path=storage_path,
            file=file_bytes,
            file_options={"content-type": content_type}
        )
        
        file_url = supabase.storage.from_("documents").get_public_url(storage_path)

        # --- 3. Insert Metadata into the SQL Database ---
        document_record = {
            "tenant_id": tenant_id,
            "uploaded_by": user_id, 
            "source_type": "pdf",
            "external_id": f"echo-{unique_id}",
            "title": filename,
            "content": extracted_text, 
            "source_date": datetime.utcnow().isoformat(),
            "source_url": file_url,
            "metadata": json.dumps({"category": "upload", "department": "General"}) 
        }

        db_response = supabase.table("documents").insert(document_record).execute()
        
        return {
            "status": "success",
            "message": "File uploaded and saved to DB successfully",
            "storage_path": storage_path,
            "file_url": file_url,
            "document_id": db_response.data[0]["id"] if db_response.data else None
        }

    except Exception as e:
        print("SUPABASE UPLOAD ERROR:", repr(e))
        return {
            "status": "error",
            "message": str(e)
        }