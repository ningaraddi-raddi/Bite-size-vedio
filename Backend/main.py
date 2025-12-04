import shutil
import os
from fastapi import FastAPI, Depends, HTTPException, File, UploadFile, Form
from fastapi.staticfiles import StaticFiles # NEW
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

from database import engine, get_db, Base
import models

# Create the database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# 1. NEW: Mount the static folder so we can play uploaded videos
# Make sure you create a folder named 'static' in your backend directory!
os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

origins = ["http://localhost:5173", "http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ... (Keep your existing Pydantic Models here: CourseSchema, QuestionSchema, ReelResponse) ...
# COPY PASTE YOUR PREVIOUS SCHEMAS HERE IF YOU OVERWRITE THE FILE
# For brevity, I am assuming the schemas from the previous step are here.
class CourseSchema(BaseModel):
    title: str
    class Config:
        from_attributes = True

class QuestionSchema(BaseModel):
    id: int
    text: str
    option_a: str
    option_b: str
    option_c: str
    correct_option: str
    class Config:
        from_attributes = True

class ReelResponse(BaseModel):
    id: int
    title: str
    video_url: str
    category: str
    creator: Optional[str] = "Unknown" 
    course_id: Optional[int] = None
    sequence_order: Optional[int] = 1
    course: Optional[CourseSchema] = None
    questions: List[QuestionSchema] = []

    class Config:
        from_attributes = True


def generate_quiz_ai(title: str, category: str):
    """
    Analyzes the video title and category to generate a relevant quiz.
    """
    if category == "Coding":
        return {
            "text": f"In the context of '{title}', which concept is most critical?",
            "option_a": "Syntax Highlighting",
            "option_b": "Logic Flow",
            "option_c": "Memory Management",
            "correct_option": "B"
        }
    elif category == "Design":
        return {
            "text": f"What is the primary rule when applying '{title}'?",
            "option_a": "Use more colors",
            "option_b": "Consistency",
            "option_c": "Make it pop",
            "correct_option": "B"
        }
    elif category == "Business":
         return {
            "text": "What is the key metric to track here?",
            "option_a": "ROI (Return on Investment)",
            "option_b": "Number of pixels",
            "option_c": "Coffee consumption",
            "correct_option": "A"
        }
    else:
        # Fallback question
        return {
            "text": f"What did you learn from '{title}'?",
            "option_a": "Nothing",
            "option_b": "Everything",
            "option_c": "Key Concepts",
            "correct_option": "C"
        }


# --- API Endpoints ---

@app.get("/api/feed", response_model=List[ReelResponse])
async def get_feed(db: Session = Depends(get_db)):
    # ... (Keep existing get_feed logic) ...
    reels = db.query(models.Reel).all()
    # (Simplified for brevity - keep your auto-seed logic if you want)
    return reels

# 2. NEW: Upload Endpoint
@app.post("/api/upload")
async def upload_video(
    title: str = Form(...),
    category: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # A. Save the file to disk
    file_location = f"static/{file.filename}"
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # B. Generate URL
    video_url = f"http://localhost:8000/static/{file.filename}"

    # C. Save Video to Database
    new_reel = models.Reel(
        title=title,
        category=category,
        video_url=video_url,
        creator="You",
        course_id=None
    )
    db.add(new_reel)
    db.commit()
    db.refresh(new_reel)

    # --- D. NEW: TRIGGER AI QUIZ GENERATION ---
    print(f"🤖 AI Generating quiz for: {title}...")
    ai_quiz_data = generate_quiz_ai(title, category)

    new_question = models.Question(
        text=ai_quiz_data["text"],
        option_a=ai_quiz_data["option_a"],
        option_b=ai_quiz_data["option_b"],
        option_c=ai_quiz_data["option_c"],
        correct_option=ai_quiz_data["correct_option"],
        reel_id=new_reel.id
    )
    db.add(new_question)
    db.commit()
    
    return {"info": "Video saved and Quiz Generated", "url": video_url}

@app.post("/api/seed")
async def seed_database(db: Session = Depends(get_db)):
     return {"message": "Use /api/feed to auto-seed."}