from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

# --- USER TABLE ---
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, default="Learner")
    xp = Column(Integer, default=0)
    level = Column(Integer, default=1)
    streak_days = Column(Integer, default=1)
    avatar_url = Column(String, default="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix")

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    creator = Column(String)
    
    reels = relationship("Reel", back_populates="course")

class Reel(Base):
    __tablename__ = "reels"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    video_url = Column(String)
    category = Column(String)
    duration = Column(Integer)
    
    # --- FIX: ADD CREATOR COLUMN HERE ---
    creator = Column(String, default="You") 
    
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=True)
    sequence_order = Column(Integer, default=1)
    
    course = relationship("Course", back_populates="reels")
    questions = relationship("Question", back_populates="reel")

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String)
    option_a = Column(String)
    option_b = Column(String)
    option_c = Column(String)
    correct_option = Column(String)
    
    reel_id = Column(Integer, ForeignKey("reels.id"))
    reel = relationship("Reel", back_populates="questions")