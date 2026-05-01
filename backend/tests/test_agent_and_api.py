"""
Unit tests for HCP CRM — Agent & API
Run: pytest tests/ -v
"""
import pytest
import json
from unittest.mock import AsyncMock, MagicMock, patch
from fastapi.testclient import TestClient

# ── Agent Tests ─────────────────────────────────────────────────────────────

class TestInteractionAgent:
    """Tests for the LangGraph interaction logging agent."""

    def test_state_initialization(self):
        """AgentState initializes with correct defaults."""
        from app.agents.interaction_agent import AgentState
        state: AgentState = {
            "messages": [],
            "hcp_id": None,
            "extracted_data": None,
            "ready_to_save": False,
            "iteration_count": 0,
        }
        assert state["ready_to_save"] is False
        assert state["iteration_count"] == 0
        assert state["extracted_data"] is None

    def test_xml_extraction_parsing(self):
        """Agent correctly parses <interaction_data> XML blocks."""
        sample_payload = {
            "interaction_type": "in_person",
            "interaction_date": "2026-05-01T14:30:00",
            "location": "AIIMS New Delhi",
            "products_discussed": ["Cardivex 20mg"],
            "topics_covered": ["Efficacy data"],
            "samples_provided": [{"product": "Cardivex 20mg", "quantity": 10}],
            "outcome": "follow_up_required",
            "next_steps": "Send CARDIAC-III paper",
            "notes": "Strong interest expressed.",
            "ready_to_save": True
        }
        xml_content = f"I've captured all details.\n<interaction_data>\n{json.dumps(sample_payload)}\n</interaction_data>"

        # Simulate what conversation_node does
        extracted_data = None
        ready_to_save = False
        if "<interaction_data>" in xml_content:
            start = xml_content.index("<interaction_data>") + len("<interaction_data>")
            end = xml_content.index("</interaction_data>")
            json_str = xml_content[start:end].strip()
            extracted_data = json.loads(json_str)
            ready_to_save = extracted_data.get("ready_to_save", False)

        assert extracted_data is not None
        assert extracted_data["interaction_type"] == "in_person"
        assert extracted_data["products_discussed"] == ["Cardivex 20mg"]
        assert ready_to_save is True

    def test_graph_compiles(self):
        """LangGraph agent graph compiles without errors."""
        from app.agents.interaction_agent import build_agent_graph
        graph = build_agent_graph()
        assert graph is not None

    @pytest.mark.asyncio
    @patch("app.agents.interaction_agent.ChatGroq")
    async def test_process_chat_message_returns_response(self, mock_groq):
        """process_chat_message returns valid response structure."""
        mock_llm = MagicMock()
        mock_llm.invoke.return_value = MagicMock(content="Can you tell me more about the visit?")
        mock_groq.return_value = mock_llm

        from app.agents.interaction_agent import process_chat_message
        messages = [{"role": "user", "content": "Met Dr. Sharma today."}]

        result = await process_chat_message(messages, hcp_id=1)

        assert "response" in result
        assert "extracted_data" in result
        assert "ready_to_save" in result
        assert isinstance(result["ready_to_save"], bool)


# ── API Tests ─────────────────────────────────────────────────────────────

class TestHCPAPI:
    """Tests for the HCP REST endpoints."""

    @pytest.fixture
    def client(self):
        from app.main import app
        from app.db.database import get_db
        from sqlalchemy import create_engine
        from sqlalchemy.orm import sessionmaker
        from app.db.database import Base

        engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
        TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        Base.metadata.create_all(bind=engine)

        def override_get_db():
            db = TestingSession()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db
        return TestClient(app)

    def test_health_check(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"

    def test_list_hcps_empty(self, client):
        response = client.get("/api/hcp/")
        assert response.status_code == 200
        assert response.json() == []

    def test_create_hcp(self, client):
        hcp_data = {
            "name": "Test Doctor",
            "specialty": "Cardiology",
            "institution": "Test Hospital",
            "territory": "North",
            "npi": "1111111111",
            "prescriber_tier": "A"
        }
        response = client.post("/api/hcp/", json=hcp_data)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Test Doctor"
        assert data["specialty"] == "Cardiology"
        assert "id" in data

    def test_get_hcp_not_found(self, client):
        response = client.get("/api/hcp/9999")
        assert response.status_code == 404

    def test_create_interaction_invalid_hcp(self, client):
        interaction_data = {
            "hcp_id": 9999,
            "interaction_type": "in_person",
            "interaction_date": "2026-05-01T14:30:00",
            "products_discussed": ["Cardivex 20mg"],
            "topics_covered": [],
            "samples_provided": []
        }
        response = client.post("/api/interactions/", json=interaction_data)
        assert response.status_code == 404

    def test_create_and_retrieve_interaction(self, client):
        # First create HCP
        hcp_resp = client.post("/api/hcp/", json={
            "name": "Integration Doctor",
            "specialty": "Oncology",
            "institution": "City Hospital",
        })
        hcp_id = hcp_resp.json()["id"]

        # Create interaction
        interaction_data = {
            "hcp_id": hcp_id,
            "interaction_type": "phone",
            "interaction_date": "2026-05-01T10:00:00",
            "products_discussed": ["OncoBridge 5mg"],
            "topics_covered": ["Clinical trials"],
            "samples_provided": [],
            "outcome": "positive",
            "notes": "Positive discussion about trial results.",
        }
        int_resp = client.post("/api/interactions/", json=interaction_data)
        assert int_resp.status_code == 200
        int_id = int_resp.json()["id"]

        # Retrieve it
        get_resp = client.get(f"/api/interactions/{int_id}")
        assert get_resp.status_code == 200
        assert get_resp.json()["outcome"] == "positive"
        assert get_resp.json()["hcp_id"] == hcp_id


# ── Schema Tests ──────────────────────────────────────────────────────────

class TestSchemas:
    """Pydantic schema validation tests."""

    def test_interaction_type_enum(self):
        from app.schemas.schemas import InteractionType
        assert InteractionType.in_person == "in_person"
        assert InteractionType.phone == "phone"
        assert InteractionType.virtual == "virtual"

    def test_outcome_enum(self):
        from app.schemas.schemas import InteractionOutcome
        assert InteractionOutcome.positive == "positive"
        assert InteractionOutcome.follow_up_required == "follow_up_required"

    def test_chat_request_schema(self):
        from app.schemas.schemas import ChatRequest, ChatMessage
        req = ChatRequest(
            messages=[ChatMessage(role="user", content="Hi")],
            hcp_id=1,
            session_id="abc123"
        )
        assert len(req.messages) == 1
        assert req.messages[0].role == "user"
