"""
LangGraph Agent for HCP Interaction Logging
Uses Groq's gemma2-9b-it model for conversational data extraction
"""
import json
import os
from typing import TypedDict, Annotated, List, Optional
from datetime import datetime
import operator

from langgraph.graph import StateGraph, END
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "your_groq_api_key_here")

PRIMARY_MODEL = "gemma2-9b-it"
EXTRACTION_MODEL = "llama-3.3-70b-versatile"

SYSTEM_PROMPT = """You are an intelligent CRM assistant for a pharmaceutical field representative. 
Your role is to help log interactions with Healthcare Professionals (HCPs) through natural conversation.

You should:
1. Ask about the interaction in a conversational, friendly way
2. Extract key information: HCP name, date/time, location, products discussed, topics covered, samples provided, outcomes, next steps
3. Summarize what you've gathered and confirm before saving
4. Generate professional medical-grade notes from the conversation

Always be concise, professional, and focused on capturing accurate interaction data.
Current date: {current_date}

Known products portfolio: Cardivex 10mg, Cardivex 20mg, NeuroPlex XR, OncoBridge 5mg, DiabeCare Pro

When you have enough information, respond with a JSON block in this format:
<interaction_data>
{{
  "interaction_type": "in_person|phone|virtual|email|conference",
  "interaction_date": "ISO datetime",
  "location": "string",
  "products_discussed": ["list"],
  "topics_covered": ["list"],
  "samples_provided": [{{"product": "name", "quantity": 0}}],
  "outcome": "positive|neutral|negative|follow_up_required",
  "next_steps": "string",
  "notes": "string",
  "ready_to_save": true|false
}}
</interaction_data>
"""

class AgentState(TypedDict):
    messages: Annotated[List, operator.add]
    hcp_id: Optional[int]
    extracted_data: Optional[dict]
    ready_to_save: bool
    iteration_count: int

def create_chat_llm(model: str = PRIMARY_MODEL):
    return ChatGroq(
        api_key=GROQ_API_KEY,
        model=model,
        temperature=0.3,
        max_tokens=1024,
    )

def conversation_node(state: AgentState) -> AgentState:
    llm = create_chat_llm(PRIMARY_MODEL)
    
    system = SystemMessage(content=SYSTEM_PROMPT.format(
        current_date=datetime.now().strftime("%Y-%m-%d")
    ))
    
    response = llm.invoke([system] + state["messages"])
    
    content = response.content
    extracted_data = None
    ready_to_save = False

    if "<interaction_data>" in content:
        try:
            start = content.index("<interaction_data>") + len("<interaction_data>")
            end = content.index("</interaction_data>")
            json_str = content[start:end].strip()
            extracted_data = json.loads(json_str)
            ready_to_save = extracted_data.get("ready_to_save", False)
            clean_content = content[:content.index("<interaction_data>")].strip()
            if not clean_content:
                clean_content = "I've captured all the details. Ready to save this interaction!"
            content = clean_content
        except (json.JSONDecodeError, ValueError):
            pass

    return {
        "messages": [AIMessage(content=content)],
        "extracted_data": extracted_data or state.get("extracted_data"),
        "ready_to_save": ready_to_save,
        "iteration_count": state.get("iteration_count", 0) + 1,
    }

def summarize_node(state: AgentState) -> AgentState:
    """Use llama for richer summarization when saving"""
    llm = create_chat_llm(EXTRACTION_MODEL)
    
    if not state.get("extracted_data"):
        return state
    
    summary_prompt = f"""Create a professional medical CRM summary for this HCP interaction:
{json.dumps(state['extracted_data'], indent=2)}

Conversation context:
{chr(10).join([f"{m.type}: {m.content}" for m in state['messages'][-6:]])}

Write a 2-3 sentence professional summary suitable for a pharmaceutical CRM record."""
    
    response = llm.invoke([HumanMessage(content=summary_prompt)])
    
    if state["extracted_data"]:
        state["extracted_data"]["ai_summary"] = response.content
    
    return state

def should_summarize(state: AgentState) -> str:
    if state.get("ready_to_save") and state.get("extracted_data"):
        return "summarize"
    return END

def build_agent_graph() -> StateGraph:
    workflow = StateGraph(AgentState)
    
    workflow.add_node("conversation", conversation_node)
    workflow.add_node("summarize", summarize_node)
    
    workflow.set_entry_point("conversation")
    
    workflow.add_conditional_edges(
        "conversation",
        should_summarize,
        {"summarize": "summarize", END: END}
    )
    workflow.add_edge("summarize", END)
    
    return workflow.compile()

agent_graph = build_agent_graph()

async def process_chat_message(
    messages: List[dict],
    hcp_id: Optional[int] = None
) -> dict:
    langchain_messages = []
    for msg in messages:
        if msg["role"] == "user":
            langchain_messages.append(HumanMessage(content=msg["content"]))
        elif msg["role"] == "assistant":
            langchain_messages.append(AIMessage(content=msg["content"]))
    
    initial_state: AgentState = {
        "messages": langchain_messages,
        "hcp_id": hcp_id,
        "extracted_data": None,
        "ready_to_save": False,
        "iteration_count": 0,
    }
    
    result = await agent_graph.ainvoke(initial_state)
    
    ai_messages = [m for m in result["messages"] if isinstance(m, AIMessage)]
    last_response = ai_messages[-1].content if ai_messages else "I'm here to help log this interaction."
    
    return {
        "response": last_response,
        "extracted_data": result.get("extracted_data"),
        "ready_to_save": result.get("ready_to_save", False),
        "interaction_draft": result.get("extracted_data") if result.get("ready_to_save") else None,
    }
