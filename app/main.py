# main.py - Unified smart endpoint version
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.parser import QueryParser
from app.visualizer import GroundwaterVisualizer
from app.database import DatabaseHelper
from app.query_handler import SmartQueryHandler
from app.llm_retriever import load_faiss_index
import os

# Global variables
parser = None
query_handler = None
db = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global parser, query_handler, db
    print("Starting up INGRES API (Smart Unified Version)...")
    try:
        db = DatabaseHelper()
        parser = QueryParser()
        visualizer = GroundwaterVisualizer()

        # Load FAISS index for LLM
        faiss_index = None
        faiss_metadata = None
        faiss_model = None

        try:
            index_path = "data/faiss_index.index"
            metadata_path = "data/chunks.pkl"
            if os.path.exists(index_path) and os.path.exists(metadata_path):
                faiss_index, faiss_metadata, faiss_model = load_faiss_index(index_path, metadata_path)
                print("FAISS index loaded - LLM enabled")
            else:
                print("FAISS index not found - LLM features disabled")
        except Exception as e:
            print(f"Could not load FAISS: {e}")

        # Initialize smart query handler
        query_handler = SmartQueryHandler(
            db=db,
            visualizer=visualizer,
            faiss_index=faiss_index,
            faiss_metadata=faiss_metadata,
            faiss_model=faiss_model
        )

        print("Smart Query Handler initialized")
        print("All components ready!")

    except Exception as e:
        print(f"Startup error: {e}")
        raise

    yield

    # Shutdown
    print("Shutting down...")
    if db:
        try:
            db.close()
            print("Database closed")
        except Exception as e:
            print(f"Shutdown error: {e}")


app = FastAPI(
    title="INGRES Groundwater API",
    version="3.0 - Smart Unified",
    description="Intelligent unified endpoint that automatically handles database queries, LLM questions, and visualizations",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "INGRES Groundwater API - Smart Unified Version",
        "version": "3.0",
        "status": "running",
        "features": {
            "database_queries": "Ask about specific groundwater data",
            "llm_knowledge": "Ask general questions about groundwater concepts",
            "visualizations": "Request charts automatically"
        },
        "examples": [
            "What is groundwater recharge?",
            "Show rainfall in Delhi 2023",
            "Plot extraction trend in Dehradun from 2020 to 2023",
            "Compare Delhi and Uttarakhand",
            "What is the extraction stage in Haridwar?"
        ]
    }


@app.get("/health")
def health_check():
    """Health check"""
    return {
        "status": "healthy",
        "database": "connected" if db else "disconnected",
        "smart_handler": "active" if query_handler else "inactive"
    }


@app.get("/query")
def smart_query(user_query: str):
    """
    SMART UNIFIED ENDPOINT

    Automatically detects what you need:
    - Database query → Returns data from MongoDB
    - General question → Answers using LLM
    - Visualization request → Returns chart/graph
    - Combination → Returns data + chart

    Examples:
    - "What is groundwater recharge?" → LLM answer
    - "Show rainfall in Delhi 2023" → Data + bar chart
    - "Plot extraction trend 2020 to 2023" → Data + line chart
    - "Groundwater level in Haridpur" → Database data
    - "Compare Delhi and Uttarakhand" → Comparison data
    """
    if not parser or not query_handler:
        raise HTTPException(status_code=503, detail="Service not initialized")

    try:
        print(f"\n{'=' * 60}")
        print(f"Query: {user_query}")
        print(f"{'=' * 60}")

        # Parse query parameters
        parsed_params = parser.parse_query(user_query)
        print(f"Parsed params: {parsed_params}")

        # Smart handler routes to appropriate service
        response = query_handler.handle_query(user_query, parsed_params)

        print(f"Response generated with intent: {response.get('intent')}")
        print(f"{'=' * 60}\n")

        return response

    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/states")
def get_states():
    """Get all available states"""
    if not db:
        raise HTTPException(status_code=503, detail="Database not initialized")

    try:
        states = db.get_all_states()
        return {"count": len(states), "states": states}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/districts")
def get_districts(state: str = None):
    """Get all districts"""
    if not db:
        raise HTTPException(status_code=503, detail="Database not initialized")

    try:
        if state:
            query = {"STATE": state.upper(), "DISTRICT": {"$ne": None}}
            districts = db.col.distinct("DISTRICT", query)
        else:
            districts = db.get_all_districts()

        return {
            "state": state if state else "all",
            "count": len(districts),
            "districts": sorted(districts)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/years")
def get_years():
    """Get all available years"""
    if not db:
        raise HTTPException(status_code=503, detail="Database not initialized")

    try:
        years = db.get_available_years()
        assessment_years = db.get_assessment_years()

        return {
            "calendar_years": years,
            "assessment_years": assessment_years
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))