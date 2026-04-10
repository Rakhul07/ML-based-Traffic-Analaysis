PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS detection_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    media_type TEXT NOT NULL,
    total_vehicles INTEGER DEFAULT 0,
    vehicle_counts TEXT DEFAULT '{}',
    violations TEXT DEFAULT '[]',
    density_level TEXT,
    processed_path TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS violation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    detection_id INTEGER NOT NULL,
    violation_type TEXT NOT NULL,
    confidence REAL,
    frame_number INTEGER DEFAULT 0,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (detection_id) REFERENCES detection_results(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_detection_created_at ON detection_results(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_violation_detection_id ON violation_logs(detection_id);
