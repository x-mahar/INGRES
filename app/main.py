# main.py
from fastapi import FastAPI, Query
from typing import Dict, Any
from fastapi.middleware.cors import CORSMiddleware

from app.parser import QueryParser
from app import llm_retriever  # manual retriever for PDF RAG

# -----------------------------
# FastAPI setup
# -----------------------------
app = FastAPI(title="INGRES Chatbot Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Load DB parser
# -----------------------------
parser = QueryParser()

# -----------------------------
# Load FAISS index + metadata + model once at startup
# -----------------------------
index, metadata, retriever_model = llm_retriever.load_faiss_index(
    index_path="data/GW_faiss.index",
    metadata_path="data/GW_metadata.pkl"
)


# -----------------------------
# Endpoints
# -----------------------------
@app.get("/")
def root():
    return {"message": "INGRES Chatbot API running ✅"}


# @app.get("/chat")
# def chat(user_query: str = Query(..., description="User natural language query")) -> Dict[str, Any]:
#     """
#     Unified chat endpoint: automatically decides whether to query the DB or the Manual/PDF RAG.
#     """
#     parsed = parser.parse_query(user_query)
#
#     response = {}
#
#     # Step 1: Check DB
#     if parsed:
#         db_results = parser.db.query_groundwater_data(parsed)
#         response["db_results"] = db_results if db_results else "No data found"
#
#     # Step 2: Always check Manual/PDF
#     top_chunks = llm_retriever.search_faiss(user_query, index, metadata, retriever_model, top_k=5)
#     manual_answer = llm_retriever.ask_llm_ollama(user_query, top_chunks, model_name="mistral")
#     response["manual_answer"] = manual_answer
#
#     return response

@app.get("/chat")
def chat(user_query: str):
    parsed = parser.parse_query(user_query)

    # Only query DB if all required fields exist
    if "state" in parsed and ("year" in parsed or ("year_from" in parsed and "year_to" in parsed)):
        results = parser.db.query_groundwater_data(parsed)
        return {
            "source": "db",
            "parsed": parsed,
            "results": results if results else "No data found"
        }
    else:
        # Fallback → Manual / PDF RAG
        top_chunks = llm_retriever.search_faiss(user_query, index, metadata, retriever_model, top_k=5)
        answer = llm_retriever.ask_llm_ollama(user_query, top_chunks, model_name="mistral")
        return {
            "source": "manual",
            "query": user_query,
            "answer": answer
        }
