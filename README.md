# AI Traffic Analysis System

Traffic image and video analysis app built with YOLOv8, FastAPI, React, and local SQLite storage.

## Project Structure

```text
ai-traffic-analysis/
|-- backend/
|   |-- main.py
|   |-- requirements.txt
|   |-- .env.example
|   |-- schema.sql
|   |-- start.bat
|   |-- database/
|   |   `-- db.py
|   |-- ml/
|   |   `-- detector.py
|   `-- routes/
|       `-- upload.py
|-- frontend/
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|   |-- start.bat
|   `-- src/
|       |-- App.jsx
|       |-- main.jsx
|       |-- services/
|       |   `-- api.js
|       |-- components/
|       `-- pages/
|-- .github/workflows/
|   `-- deploy-frontend-gh-pages.yml
|-- .gitignore
`-- start-all.bat
```

## Requirements

- Python 3.10 to 3.12
- Node.js 18+

Python 3.12 is the safest choice for this project.

## Backend Setup

From `backend/`:

```cmd
start.bat
```

Manual setup:

```cmd
py -3.12 -m venv venv
venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env
venv\Scripts\python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Important:

- Use `venv\Scripts\python -m pip ...`, not plain `pip ...`
- On machines where `python` points to 3.14, plain `pip install -r requirements.txt` can fail on `pydantic-core`

Backend URLs:

- API: `http://localhost:8000`
- Health: `http://localhost:8000/health`
- Docs: `http://localhost:8000/docs`

## Frontend Setup

From `frontend/`:

```cmd
npm install
npm run dev
```

Frontend URL:

- App: `http://localhost:3000`

## Storage

The app now uses only local storage:

- SQLite database: `backend/traffic.db`
- Uploaded files: `backend/uploads/`
- Processed files: `backend/uploads/processed/`

These files are runtime artifacts and are ignored by `.gitignore`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload image or video and analyze it |
| GET | `/api/results` | List past analyses |
| GET | `/api/results/{id}` | Get one analysis result |
| GET | `/api/media/{filename}` | Serve a processed output file |
| GET | `/api/stats` | Dashboard summary stats |
| GET | `/health` | Health check |

## Current Detection Rules

Vehicle classes:

- Car
- Bike
- Bus
- Truck

Violation heuristics:

- Overcrowding on two-wheelers
- High traffic congestion

These are simple heuristics for demo use, not enforcement-grade models.

## Deployment

The frontend can be deployed to GitHub Pages with the workflow in `.github/workflows/deploy-frontend-gh-pages.yml`.

If you deploy the backend separately, set:

```env
VITE_API_BASE_URL=https://your-backend.example.com/api
```

The frontend uses `HashRouter`, so deployed URLs look like `/#/results/1`.

## Troubleshooting

### `pydantic-core` / Rust install error

You are almost certainly using the wrong interpreter. Run:

```cmd
venv\Scripts\python -m pip install -r requirements.txt
```

instead of:

```cmd
pip install -r requirements.txt
```

### Frontend proxy `ECONNREFUSED`

The frontend is running, but the backend is not. Start the backend on port `8000`, then refresh the page.

### Missing model or database files

That is expected after cleanup. They are runtime files:

- `traffic.db` is recreated on startup
- `uploads/` is recreated when needed
- `yolov8n.pt` is downloaded again by YOLO if missing
