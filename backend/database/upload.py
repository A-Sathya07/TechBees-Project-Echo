import uuid

from config import supabase


def upload_document(file_bytes, tenant_id, filename, content_type):
    tenant_folder = str(uuid.UUID(str(tenant_id)))
    storage_path = f"{tenant_folder}/{filename}"

    result = (
        supabase
        .storage
        .from_("Documents")
        .upload(
            storage_path,
            file_bytes,
            {
                "content-type": content_type,
                "upsert": False
            }
        )
    )

    return result
