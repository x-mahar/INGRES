from fastapi import FastAPI
from app.parser import QueryParser
from app.visualizer import SimpleVisualizer

app = FastAPI()
parser = QueryParser()

@app.get("/")
def root():
    return {"message": "INGRES API running"}

@app.get("/query")
def chat(user_query: str):
    try:
        # Parse query
        parsed = parser.parse_query(user_query)
        print(f"Parsed: {parsed}")
        
        # Get data
        results = parser.db.query_groundwater_data(parsed)
        print(f"Found {len(results)} records")
        
        # Create visualization
        visualizer = SimpleVisualizer()
        chart_image = visualizer.create_simple_chart(results, user_query, "Groundwater Analysis")
        print("Visualization generated")
        
        return {
            "query": user_query,
            "parsed_params": parsed,
            "data_count": len(results),
            "visualization_type": "chart" if any(word in user_query.lower() for word in ['chart', 'graph', 'plot', 'bar', 'line']) else "table",
            "chart_image": chart_image,
            "data": results[:3]  # Preview only
        }
        
    except Exception as e:
        print(f"Error: {e}")
        return {"error": str(e)}