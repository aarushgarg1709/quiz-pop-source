# Quiz Pop

A playful general-knowledge quiz web app — React + FastAPI + MongoDB.

## Stack
- Frontend: React 19, Tailwind, Framer Motion, shadcn/ui, sonner
- Backend: FastAPI, Motor (async MongoDB), Pydantic
- DB: MongoDB

## Run locally

### Backend
```bash
cd backend
cp .env.example .env       # edit MONGO_URL / DB_NAME
pip install -r requirements.txt
uvicorn server:app --reload --port 8001
```

### Frontend
```bash
cd frontend
cp .env.example .env       # set REACT_APP_BACKEND_URL=http://localhost:8001
yarn install
yarn start
```

Open http://localhost:3000

## API
- `GET  /api/questions` — 15 shuffled questions
- `POST /api/leaderboard` — `{name, score, total}` -> save score
- `GET  /api/leaderboard?limit=10` — top scores
