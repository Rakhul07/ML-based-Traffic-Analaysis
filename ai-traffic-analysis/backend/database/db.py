import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

from dotenv import load_dotenv

load_dotenv()

BACKEND_DIR = Path(__file__).resolve().parents[1]
SCHEMA_PATH = BACKEND_DIR / "schema.sql"
DEFAULT_DATABASE_URL = "sqlite:///./traffic.db"


def _database_url() -> str:
    return os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL)


def _sqlite_path() -> Path:
    database_url = _database_url()
    prefix = "sqlite:///"
    if not database_url.startswith(prefix):
        raise RuntimeError("Only sqlite DATABASE_URL values are supported.")

    raw_path = database_url[len(prefix) :]
    path = Path(raw_path)
    if not path.is_absolute():
        path = (BACKEND_DIR / path).resolve()
    return path


@contextmanager
def _get_connection():
    db_path = _sqlite_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    _ensure_schema(connection)

    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


def _utc_timestamp() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _decode_json(value, default):
    if value in (None, ""):
        return default.copy() if isinstance(default, (dict, list)) else default

    if isinstance(value, (dict, list)):
        return value

    try:
        return json.loads(value)
    except (TypeError, json.JSONDecodeError):
        return default.copy() if isinstance(default, (dict, list)) else default


def _ensure_schema(connection: sqlite3.Connection):
    expected_tables = {"detection_results", "violation_logs"}
    rows = connection.execute(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN (?, ?)",
        tuple(expected_tables),
    ).fetchall()
    existing_tables = {row["name"] for row in rows}

    if existing_tables == expected_tables:
        return

    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    connection.executescript(schema_sql)


def init_db():
    with _get_connection() as connection:
        _ensure_schema(connection)
    print(f"SQLite initialized at {_sqlite_path()}.")


def store_processed_media(file_path: str | Path) -> str:
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"Processed media not found: {path}")
    return path.name


def get_processed_media_url(media_key: str) -> str:
    safe_name = quote(Path(media_key).name)
    return f"/api/media/{safe_name}"


def create_detection_result(filename: str, media_type: str, result: dict, processed_reference: str) -> dict:
    vehicle_counts = result.get("vehicle_counts") or {}
    violations = result.get("violations") or []
    created_at = _utc_timestamp()

    with _get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO detection_results (
                filename,
                media_type,
                total_vehicles,
                vehicle_counts,
                violations,
                density_level,
                processed_path,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                filename,
                media_type,
                int(result.get("total_vehicles", 0)),
                json.dumps(vehicle_counts),
                json.dumps(violations),
                result.get("density_level"),
                processed_reference,
                created_at,
            ),
        )
        detection_id = cursor.lastrowid

        stored_violations = []
        for violation in violations:
            violation_created_at = _utc_timestamp()
            violation_cursor = connection.execute(
                """
                INSERT INTO violation_logs (
                    detection_id,
                    violation_type,
                    confidence,
                    frame_number,
                    description,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    detection_id,
                    violation.get("type", "unknown"),
                    float(violation.get("confidence", 0.0)),
                    int(violation.get("frame", 0)),
                    violation.get("description", ""),
                    violation_created_at,
                ),
            )
            stored_violations.append(
                {
                    "id": str(violation_cursor.lastrowid),
                    "type": violation.get("type", "unknown"),
                    "confidence": float(violation.get("confidence", 0.0)),
                    "frame": int(violation.get("frame", 0)),
                    "description": violation.get("description", ""),
                    "created_at": violation_created_at,
                }
            )

    return {
        "id": str(detection_id),
        "filename": filename,
        "media_type": media_type,
        "total_vehicles": int(result.get("total_vehicles", 0)),
        "vehicle_counts": vehicle_counts,
        "violations": stored_violations or violations,
        "density_level": result.get("density_level"),
        "created_at": created_at,
        "processed_path": processed_reference,
    }


def list_detection_results(skip: int = 0, limit: int = 20) -> list[dict]:
    with _get_connection() as connection:
        rows = connection.execute(
            """
            SELECT
                dr.*,
                COALESCE(v.violation_count, 0) AS violation_count
            FROM detection_results dr
            LEFT JOIN (
                SELECT detection_id, COUNT(*) AS violation_count
                FROM violation_logs
                GROUP BY detection_id
            ) v ON v.detection_id = dr.id
            ORDER BY dr.created_at DESC, dr.id DESC
            LIMIT ? OFFSET ?
            """,
            (limit, skip),
        ).fetchall()

    results = []
    for row in rows:
        violation_count = int(row["violation_count"] or 0)
        if violation_count == 0:
            violation_count = len(_decode_json(row["violations"], []))

        results.append(
            {
                "id": str(row["id"]),
                "filename": row["filename"],
                "media_type": row["media_type"],
                "total_vehicles": int(row["total_vehicles"] or 0),
                "vehicle_counts": _decode_json(row["vehicle_counts"], {}),
                "density_level": row["density_level"],
                "created_at": row["created_at"],
                "processed_path": row["processed_path"],
                "violation_count": violation_count,
            }
        )

    return results


def get_detection_result(result_id: str) -> dict | None:
    with _get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM detection_results WHERE id = ?",
            (result_id,),
        ).fetchone()
        if row is None:
            return None

        violation_rows = connection.execute(
            """
            SELECT *
            FROM violation_logs
            WHERE detection_id = ?
            ORDER BY created_at ASC, id ASC
            """,
            (result_id,),
        ).fetchall()

    violations = [
        {
            "id": str(violation["id"]),
            "type": violation["violation_type"],
            "confidence": violation["confidence"],
            "frame": int(violation["frame_number"] or 0),
            "description": violation["description"],
            "created_at": violation["created_at"],
        }
        for violation in violation_rows
    ]
    if not violations:
        violations = _decode_json(row["violations"], [])

    return {
        "id": str(row["id"]),
        "filename": row["filename"],
        "media_type": row["media_type"],
        "total_vehicles": int(row["total_vehicles"] or 0),
        "vehicle_counts": _decode_json(row["vehicle_counts"], {}),
        "density_level": row["density_level"],
        "created_at": row["created_at"],
        "processed_path": row["processed_path"],
        "violations": violations,
    }


def get_dashboard_stats() -> dict:
    with _get_connection() as connection:
        records = connection.execute(
            "SELECT id, total_vehicles, density_level, vehicle_counts, violations FROM detection_results"
        ).fetchall()
        violation_totals = {
            row["detection_id"]: row["violation_count"]
            for row in connection.execute(
                """
                SELECT detection_id, COUNT(*) AS violation_count
                FROM violation_logs
                GROUP BY detection_id
                """
            ).fetchall()
        }

    total_analyses = len(records)
    total_vehicles = 0
    total_violations = 0
    vehicle_type_totals: dict[str, int] = {}
    density_distribution = {"Low": 0, "Medium": 0, "High": 0}

    for record in records:
        total_vehicles += int(record["total_vehicles"] or 0)

        for vehicle_type, count in _decode_json(record["vehicle_counts"], {}).items():
            vehicle_type_totals[vehicle_type] = vehicle_type_totals.get(vehicle_type, 0) + int(count)

        density_level = record["density_level"]
        if density_level:
            density_distribution[density_level] = density_distribution.get(density_level, 0) + 1

        violation_count = violation_totals.get(record["id"], 0)
        if violation_count == 0:
            violation_count = len(_decode_json(record["violations"], []))
        total_violations += violation_count

    return {
        "total_analyses": total_analyses,
        "total_vehicles_detected": total_vehicles,
        "total_violations": total_violations,
        "vehicle_type_totals": vehicle_type_totals,
        "density_distribution": density_distribution,
    }
