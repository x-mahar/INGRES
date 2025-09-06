# main.py
from fastapi import FastAPI, Query
from app.parser import QueryParser
from typing import Dict, Any
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(title="INGRES Chatbot Backend")

# Allow local dev origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create a single parser instance
parser = QueryParser()

@app.get("/")
def root():
    return {"message": "INGRES Chatbot API running ✅"}


@app.get("/query")
def query_bot(user_query: str = Query(..., description="User natural language query", example="Show groundwater of Andhra Pradesh in 2020")) -> Dict[str, Any]:
    """
    Parse the user natural language query and return results from DB
    Example: /query?user_query=Show groundwater of Andhra Pradesh in 2020
    """
    parsed: Dict[str, Any] = parser.parse_query(user_query)

    if not parsed:
        return {"error": "Could not understand your query ❌"}

    results = parser.db.query_groundwater_data(parsed)

    if not results:
        return {"message": "No data found for your query", "parsed": parsed}

    return {
        "parsed": parsed,
        "results": results
    }
