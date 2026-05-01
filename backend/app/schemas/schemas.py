from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class InteractionType(str, Enum):
    in_person = "in_person"
    phone = "phone"
    virtual = "virtual"
    email = "email"
    conference = "conference"

class InteractionOutcome(str, Enum):
    positive = "positive"
    neutral = "neutral"
    negative = "negative"
    follow_up_required = "follow_up_required"

class HCPBase(BaseModel):
    name: str
    specialty: Optional[str] = None
    institution: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    territory: Optional[str] = None
    npi: Optional[str] = None
    prescriber_tier: Optional[str] = None

class HCPCreate(HCPBase):
    pass

class HCPResponse(HCPBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class InteractionCreate(BaseModel):
    hcp_id: int
    interaction_type: InteractionType
    interaction_date: datetime
    location: Optional[str] = None
    products_discussed: Optional[List[str]] = []
    topics_covered: Optional[List[str]] = []
    samples_provided: Optional[List[dict]] = []
    outcome: Optional[InteractionOutcome] = None
    next_steps: Optional[str] = None
    notes: Optional[str] = None
    follow_up_date: Optional[datetime] = None

class InteractionResponse(InteractionCreate):
    id: int
    ai_summary: Optional[str] = None
    sentiment_score: Optional[int] = None
    created_at: datetime
    class Config:
        from_attributes = True

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    hcp_id: Optional[int] = None
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    extracted_data: Optional[dict] = None
    ready_to_save: bool = False
    interaction_draft: Optional[dict] = None
