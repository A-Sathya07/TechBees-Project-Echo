from config import supabase
import time
import json
from datetime import datetime, timezone

def upload_document(file_bytes, user_id, filename, content_type, extracted_text):
    try:
        if not user_id:
            return {"status": "error", "message": "User ID is required"}

        user_check = supabase.table("users").select("id, tenant_id").eq("id", user_id).execute()
        
        if not user_check.data:
            return {"status": "error", "message": "Unauthorized: User does not exist"}

        tenant_id = user_check.data[0]["tenant_id"]

        unique_id = int(time.time())
        storage_path = f"{unique_id}_{filename}" 

        # FIX: Change "documents" to "Documents" (capital D) here
        supabase.storage.from_("Documents").upload(
            path=storage_path,
            file=file_bytes,
            file_options={"content-type": content_type}
        )
        
        # FIX: Change "documents" to "Documents" here as well
        file_url = supabase.storage.from_("Documents").get_public_url(storage_path)

        source_date = datetime.now(timezone.utc).isoformat()
        document_record = {
            "tenant_id": tenant_id,
            "uploaded_by": user_id, 
            "source_type": "pdf",
            "external_id": f"echo-{unique_id}",
            "title": filename,
            "content": extracted_text, 
            "source_date": source_date,
            "source_url": file_url,
            "metadata": json.dumps({"category": "upload", "department": "General"}) 
        }

        db_response = supabase.table("documents").insert(document_record).execute()
        
        return {
            "status": "success",
            "message": "File uploaded and saved to DB successfully",
            "storage_path": storage_path,
            "file_url": file_url,
            "document_id": db_response.data[0]["id"] if db_response.data else None,
            "source_date": source_date,
        }

    except Exception as e:
        print("SUPABASE UPLOAD ERROR:", repr(e))
        return {
            "status": "error",
            "message": str(e)
        }
