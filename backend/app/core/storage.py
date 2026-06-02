import os
from app.config import settings

# Path for local uploads fallback
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static_uploads")

def get_s3_client():
    try:
        import boto3
    except ImportError:
        return None

    if not settings.R2_ACCESS_KEY_ID or not settings.R2_SECRET_ACCESS_KEY:
        return None
    
    endpoint_url = settings.R2_ENDPOINT_URL
    if not endpoint_url and settings.R2_ACCOUNT_ID:
        endpoint_url = f"https://{settings.R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
        
    return boto3.client(
        's3',
        aws_access_key_id=settings.R2_ACCESS_KEY_ID,
        aws_secret_access_key=settings.R2_SECRET_ACCESS_KEY,
        endpoint_url=endpoint_url,
        region_name="auto"
    )

def upload_file(file_content: bytes, key: str) -> str:
    """
    Uploads file content to S3/R2 bucket.
    If credentials are not present, writes locally.
    """
    client = get_s3_client()
    if client:
        try:
            client.put_object(
                Bucket=settings.R2_BUCKET_NAME,
                Key=key,
                Body=file_content
            )
            return key
        except Exception as e:
            print(f"S3/R2 direct upload failed: {e}")
            
    # Local fallback
    local_path = os.path.join(UPLOAD_DIR, key)
    os.makedirs(os.path.dirname(local_path), exist_ok=True)
    with open(local_path, "wb") as f:
        f.write(file_content)
    return key

def generate_presigned_url(s3_key: str, expiry: int = 3600) -> str:
    """
    Generates a pre-signed GET URL for file download.
    """
    client = get_s3_client()
    if client:
        try:
            url = client.generate_presigned_url(
                'get_object',
                Params={
                    'Bucket': settings.R2_BUCKET_NAME,
                    'Key': s3_key
                },
                ExpiresIn=expiry
            )
            return url
        except Exception as e:
            print(f"S3/R2 pre-signed get url error: {e}")
            
    # Local fallback API endpoint url
    api_url = settings.FRONTEND_URL.replace("5173", "8000")
    return f"{api_url}/api/v1/workers/download/{s3_key}"

def generate_presigned_put_url(s3_key: str, expiry: int = 3600) -> str:
    """
    Generates a pre-signed PUT URL for client-side uploads.
    """
    client = get_s3_client()
    if client:
        try:
            url = client.generate_presigned_url(
                'put_object',
                Params={
                    'Bucket': settings.R2_BUCKET_NAME,
                    'Key': s3_key
                },
                ExpiresIn=expiry
            )
            return url
        except Exception as e:
            print(f"S3/R2 pre-signed put url error: {e}")

    # Local fallback PUT upload API endpoint url
    api_url = settings.FRONTEND_URL.replace("5173", "8000")
    return f"{api_url}/api/v1/workers/me/upload-local/{s3_key}"
