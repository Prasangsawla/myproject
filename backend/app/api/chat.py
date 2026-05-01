from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import ChatRequest, ChatResponse
from app.agents.interaction_agent import process_chat_message

router = APIRouter()

@router.post("/message", response_model=ChatResponse)
async def chat_message(request: ChatRequest, db: Session = Depends(get_db)):
    try:
        messages = [{"role": m.role, "content": m.content} for m in request.messages]
        result = await process_chat_message(messages, hcp_id=request.hcp_id)
        return ChatResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-summary")
async def generate_summary(notes: str, hcp_name: str = ""):
    from langchain_groq import ChatGroq
    from langchain_core.messages import HumanMessage
    import os

    llm = ChatGroq(
        api_key=os.getenv("GROQ_API_KEY", ""),
        model="llama-3.3-70b-versatile",
        temperature=0.2,
        max_tokens=512,
    )
    
    prompt = f"""Generate a professional pharmaceutical CRM interaction summary.
HCP: {hcp_name}
Notes: {notes}

Write a concise 2-3 sentence professional summary."""
    
    response = llm.invoke([HumanMessage(content=prompt)])
    return {"summary": response.content}
