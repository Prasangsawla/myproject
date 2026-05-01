from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import interactions, hcp, chat
from app.db.database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="HCP CRM API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(interactions.router, prefix="/api/interactions", tags=["interactions"])
app.include_router(hcp.router, prefix="/api/hcp", tags=["hcp"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "HCP CRM API"}
