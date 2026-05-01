#!/usr/bin/env python3
"""
Seed script — populates the database with realistic HCP and interaction demo data.
Run: python seed.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

from datetime import datetime, timedelta
from app.db.database import SessionLocal, engine, Base
from app.models.models import HCP, Interaction

Base.metadata.create_all(bind=engine)

HCPS = [
    dict(name="Priya Sharma", specialty="Cardiology", institution="AIIMS New Delhi",
         email="p.sharma@aiims.edu", phone="+91-11-2658-8500", territory="North Delhi",
         npi="1234567890", prescriber_tier="A"),
    dict(name="Rajesh Kumar", specialty="Neurology", institution="Apollo Hospital Gurgaon",
         email="r.kumar@apollo.com", phone="+91-124-4285000", territory="Gurgaon",
         npi="0987654321", prescriber_tier="A"),
    dict(name="Anita Patel", specialty="Oncology", institution="Tata Memorial Centre",
         email="a.patel@tmc.gov.in", phone="+91-22-2417-7000", territory="Mumbai Central",
         npi="1122334455", prescriber_tier="B"),
    dict(name="Suresh Mehta", specialty="Endocrinology", institution="KEM Hospital Mumbai",
         email="s.mehta@kem.edu", phone="+91-22-2410-7000", territory="South Mumbai",
         npi="5544332211", prescriber_tier="B"),
    dict(name="Kavitha Nair", specialty="Internal Medicine", institution="Manipal Hospital Bangalore",
         email="k.nair@manipal.com", phone="+91-80-2502-4444", territory="Bangalore",
         npi="9988776655", prescriber_tier="A"),
]

INTERACTIONS_TEMPLATE = [
    dict(interaction_type="in_person", location="AIIMS New Delhi — Cardiology Wing",
         products_discussed=["Cardivex 20mg", "Cardivex 10mg"],
         topics_covered=["Efficacy data", "Dosing guidelines", "Clinical trials"],
         samples_provided=[{"product": "Cardivex 20mg", "quantity": 10}, {"product": "Cardivex 10mg", "quantity": 5}],
         outcome="follow_up_required", days_ago=0,
         notes="Dr. Sharma showed strong interest in CARDIAC-III trial data. Manages ~45 hypertension patients.",
         ai_summary="Dr. Sharma expressed significant interest in Cardivex 20mg for refractory hypertension. She requested the full CARDIAC-III paper before making a prescribing decision. Follow-up call scheduled in 2 weeks.",
         next_steps="Send CARDIAC-III paper; follow-up call in 2 weeks", follow_up_days=14),

    dict(interaction_type="phone", location="",
         products_discussed=["NeuroPlex XR"],
         topics_covered=["Side effects", "Patient cases"],
         samples_provided=[],
         outcome="positive", days_ago=1,
         notes="Dr. Kumar reported positive patient outcomes with NeuroPlex XR. Two complex migraine cases resolved.",
         ai_summary="Dr. Kumar shared two successful migraine case studies using NeuroPlex XR, expressing high satisfaction with the drug's efficacy and tolerability profile.",
         next_steps="Share Q2 outcomes data template", follow_up_days=30),

    dict(interaction_type="virtual", location="Zoom",
         products_discussed=["OncoBridge 5mg"],
         topics_covered=["Clinical trials", "Reimbursement", "Formulary access"],
         samples_provided=[],
         outcome="positive", days_ago=3,
         notes="Presented Phase III OncoBridge data. Dr. Patel interested in formulary listing.",
         ai_summary="Dr. Patel reviewed Phase III OncoBridge 5mg trial results positively and initiated inquiry about formulary inclusion at Tata Memorial Centre.",
         next_steps="Submit formulary dossier to pharmacy committee", follow_up_days=7),
]

def seed():
    db = SessionLocal()
    try:
        existing = db.query(HCP).count()
        if existing > 0:
            print(f"Database already has {existing} HCPs. Skipping seed.")
            return

        print("Seeding HCPs...")
        hcp_objects = []
        for h in HCPS:
            hcp = HCP(**h)
            db.add(hcp)
            hcp_objects.append(hcp)
        db.flush()

        print("Seeding interactions...")
        for i, template in enumerate(INTERACTIONS_TEMPLATE):
            hcp = hcp_objects[i % len(hcp_objects)]
            template = template.copy()
            days_ago = template.pop("days_ago")
            follow_up_days = template.pop("follow_up_days")

            interaction = Interaction(
                hcp_id=hcp.id,
                rep_id=1,
                interaction_date=datetime.now() - timedelta(days=days_ago),
                follow_up_date=datetime.now() + timedelta(days=follow_up_days),
                **template
            )
            db.add(interaction)

        db.commit()
        print(f"✓ Seeded {len(HCPS)} HCPs and {len(INTERACTIONS_TEMPLATE)} interactions.")
    except Exception as e:
        db.rollback()
        print(f"✗ Seed failed: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed()
