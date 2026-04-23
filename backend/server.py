from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import random
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------- Quiz Data ----------
QUESTIONS = [
    {
        "id": "q1",
        "question": "What is the capital city of France?",
        "answers": ["Paris", "Rome", "Berlin", "Madrid"],
        "correct": "Paris",
    },
    {
        "id": "q2",
        "question": "Which planet is known as the Red Planet?",
        "answers": ["Venus", "Mars", "Jupiter", "Mercury"],
        "correct": "Mars",
    },
    {
        "id": "q3",
        "question": "How many days are there in a week?",
        "answers": ["5", "6", "7", "8"],
        "correct": "7",
    },
    {
        "id": "q4",
        "question": "Which animal is called the King of the Jungle?",
        "answers": ["Tiger", "Elephant", "Lion", "Bear"],
        "correct": "Lion",
    },
    {
        "id": "q5",
        "question": "What do bees make?",
        "answers": ["Milk", "Honey", "Sugar", "Juice"],
        "correct": "Honey",
    },
    {
        "id": "q6",
        "question": "Which ocean is the largest in the world?",
        "answers": ["Indian Ocean", "Arctic Ocean", "Pacific Ocean", "Atlantic Ocean"],
        "correct": "Pacific Ocean",
    },
    {
        "id": "q7",
        "question": "How many colors are there in a rainbow?",
        "answers": ["5", "6", "7", "8"],
        "correct": "7",
    },
    {
        "id": "q8",
        "question": "Which is the fastest land animal?",
        "answers": ["Cheetah", "Horse", "Tiger", "Leopard"],
        "correct": "Cheetah",
    },
    {
        "id": "q9",
        "question": "Which shape has three sides?",
        "answers": ["Circle", "Square", "Rectangle", "Triangle"],
        "correct": "Triangle",
    },
    {
        "id": "q10",
        "question": "Which gas do humans need to breathe?",
        "answers": ["Oxygen", "Carbon Dioxide", "Hydrogen", "Nitrogen"],
        "correct": "Oxygen",
    },
    {
        "id": "q11",
        "question": "Which element has the chemical symbol 'Au'?",
        "answers": ["Silver", "Gold", "Aluminium", "Argon"],
        "correct": "Gold",
    },
    {
        "id": "q12",
        "question": "In which year did the Berlin Wall fall?",
        "answers": ["1987", "1989", "1991", "1993"],
        "correct": "1989",
    },
    {
        "id": "q13",
        "question": "Who painted 'The Starry Night'?",
        "answers": ["Pablo Picasso", "Claude Monet", "Vincent van Gogh", "Leonardo da Vinci"],
        "correct": "Vincent van Gogh",
    },
    {
        "id": "q14",
        "question": "What is the longest river in the world?",
        "answers": ["Amazon", "Nile", "Yangtze", "Mississippi"],
        "correct": "Nile",
    },
    {
        "id": "q15",
        "question": "Which country gifted the Statue of Liberty to the United States?",
        "answers": ["United Kingdom", "Spain", "France", "Italy"],
        "correct": "France",
    },
]

POINTS_PER_CORRECT = 10


# ---------- Models ----------
class Question(BaseModel):
    id: str
    question: str
    answers: List[str]
    correct: str


class LeaderboardEntryCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=24)
    score: int
    total: int


class LeaderboardEntry(BaseModel):
    id: str
    name: str
    score: int
    total: int
    timestamp: datetime


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "Quiz Pop API", "points_per_correct": POINTS_PER_CORRECT}


@api_router.get("/questions", response_model=List[Question])
async def get_questions():
    """Return quiz questions with shuffled order + shuffled answers."""
    shuffled = [q.copy() for q in QUESTIONS]
    random.shuffle(shuffled)
    for q in shuffled:
        a = q["answers"][:]
        random.shuffle(a)
        q["answers"] = a
    return shuffled


@api_router.post("/leaderboard", response_model=LeaderboardEntry)
async def submit_score(entry: LeaderboardEntryCreate):
    name = entry.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Name cannot be empty")

    doc = {
        "id": str(uuid.uuid4()),
        "name": name[:24],
        "score": int(entry.score),
        "total": int(entry.total),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    await db.leaderboard.insert_one(doc)
    return LeaderboardEntry(
        id=doc["id"],
        name=doc["name"],
        score=doc["score"],
        total=doc["total"],
        timestamp=datetime.fromisoformat(doc["timestamp"]),
    )


@api_router.get("/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard(limit: int = 10):
    cursor = db.leaderboard.find({}, {"_id": 0}).sort(
        [("score", -1), ("timestamp", 1)]
    ).limit(limit)
    rows = await cursor.to_list(length=limit)
    out = []
    for r in rows:
        ts = r.get("timestamp")
        if isinstance(ts, str):
            ts = datetime.fromisoformat(ts)
        out.append(
            LeaderboardEntry(
                id=r["id"],
                name=r["name"],
                score=r["score"],
                total=r["total"],
                timestamp=ts,
            )
        )
    return out


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
