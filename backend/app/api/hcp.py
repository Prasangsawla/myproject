from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import HCP
from app.schemas.schemas import HCPCreate, HCPResponse

router = APIRouter()

@router.get("/", response_model=List[HCPResponse])
def list_hcps(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(HCP).offset(skip).limit(limit).all()

@router.post("/", response_model=HCPResponse)
def create_hcp(hcp: HCPCreate, db: Session = Depends(get_db)):
    db_hcp = HCP(**hcp.dict())
    db.add(db_hcp)
    db.commit()
    db.refresh(db_hcp)
    return db_hcp

@router.get("/{hcp_id}", response_model=HCPResponse)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp

@router.get("/search/{query}", response_model=List[HCPResponse])
def search_hcps(query: str, db: Session = Depends(get_db)):
    return db.query(HCP).filter(
        HCP.name.ilike(f"%{query}%") | HCP.specialty.ilike(f"%{query}%")
    ).limit(20).all()
