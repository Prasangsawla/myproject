from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base
import enum

class InteractionType(str, enum.Enum):
    in_person = "in_person"
    phone = "phone"
    virtual = "virtual"
    email = "email"
    conference = "conference"

class InteractionOutcome(str, enum.Enum):
    positive = "positive"
    neutral = "neutral"
    negative = "negative"
    follow_up_required = "follow_up_required"

class HCP(Base):
    __tablename__ = "hcps"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    specialty = Column(String(100))
    institution = Column(String(200))
    email = Column(String(150))
    phone = Column(String(30))
    territory = Column(String(100))
    npi = Column(String(20), unique=True)
    prescriber_tier = Column(String(10))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    interactions = relationship("Interaction", back_populates="hcp")

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id"), nullable=False)
    rep_id = Column(Integer, default=1)
    interaction_type = Column(Enum(InteractionType), nullable=False)
    interaction_date = Column(DateTime(timezone=True), nullable=False)
    location = Column(String(200))
    products_discussed = Column(JSON, default=[])
    topics_covered = Column(JSON, default=[])
    samples_provided = Column(JSON, default=[])
    outcome = Column(Enum(InteractionOutcome))
    next_steps = Column(Text)
    notes = Column(Text)
    ai_summary = Column(Text)
    sentiment_score = Column(Integer)
    follow_up_date = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    hcp = relationship("HCP", back_populates="interactions")
