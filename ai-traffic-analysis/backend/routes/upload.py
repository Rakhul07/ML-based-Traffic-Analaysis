import os
import uuid
import aiofiles
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from pathlib import Path

from database.db import (
    create_detection_result,
    get_dashboard_stats,
    get_detection_result,
    get_processed_media_url,
    list_detection_results,
    store_processed_media,
)
from ml.detector import TrafficDetector, process_image, process_video

router = APIRouter(prefix="/api", tags=["analysis"])

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "uploads"))
PROCESSED_DIR = UPLOAD_DIR / "processed"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".mp4"}
MAX_SIZE = int(os.getenv("MAX_FILE_SIZE", 104857600))  # 100MB

# Singleton detector (loaded once at startup)
_detector: TrafficDetector | None = None

def get_detector() -> TrafficDetector:
    global _detector
    if _detector is None:
        model_path = os.getenv("MODEL_PATH", "yolov8n.pt")
        _detector = TrafficDetector(model_path)
    return _detector


@router.post("/upload")
async def upload_and_analyze(
    file: UploadFile = File(...),
):
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Unsupported file type: {ext}. Allowed: {ALLOWED_EXTENSIONS}")

    # Save uploaded file
    unique_name = f"{uuid.uuid4().hex}{ext}"
    save_path = UPLOAD_DIR / unique_name

    async with aiofiles.open(save_path, "wb") as f:
        content = await file.read()
        if len(content) > MAX_SIZE:
            raise HTTPException(413, "File too large")
        await f.write(content)

    # Determine media type
    media_type = "video" if ext == ".mp4" else "image"
    output_name = f"processed_{unique_name}"
    output_path = PROCESSED_DIR / output_name

    # Run detection
    detector = get_detector()
    try:
        if media_type == "image":
            result = process_image(str(save_path), str(output_path), detector)
        else:
            result = process_video(str(save_path), str(output_path), detector)
            
        processed_reference = store_processed_media(output_path)
        record = create_detection_result(file.filename, media_type, result, processed_reference)
    except RuntimeError as e:
        if output_path.exists():
            output_path.unlink()
        raise HTTPException(500, str(e))
    except Exception as e:
        if output_path.exists():
            output_path.unlink()
        raise HTTPException(500, f"Detection failed: {str(e)}")
    finally:
        if save_path.exists():
            save_path.unlink()

    record["processed_url"] = get_processed_media_url(record['processed_path'])
    return {
        "id": record["id"],
        "filename": record["filename"],
        "media_type": record["media_type"],
        "total_vehicles": record["total_vehicles"],
        "vehicle_counts": record["vehicle_counts"],
        "violations": record["violations"],
        "density_level": record["density_level"],
        "processed_url": record["processed_url"],
    }


@router.get("/results")
def list_results(skip: int = 0, limit: int = 20):
    records = list_detection_results(skip=skip, limit=limit)
    for record in records:
        record["processed_url"] = get_processed_media_url(record['processed_path'])
    return records


@router.get("/results/{result_id}")
def get_result(result_id: str):
    record = get_detection_result(result_id)
    if not record:
        raise HTTPException(404, "Result not found")
    record["processed_url"] = get_processed_media_url(record['processed_path'])
    return record


@router.get("/media/{filename}")
def serve_media(filename: str):
    media_path = PROCESSED_DIR / Path(filename).name
    if not media_path.exists():
        raise HTTPException(404, "File not found")
    return FileResponse(media_path)


@router.get("/stats")
def get_stats():
    return get_dashboard_stats()
