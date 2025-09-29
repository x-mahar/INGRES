# parser.py - Simple version
import re
from typing import Dict, Any
from app.database import DatabaseHelper

class QueryParser:
    def __init__(self):
        self.db = DatabaseHelper()
        self.states = [s.lower() for s in self.db.get_all_states()]
        self.statuses = [s.lower() for s in self.db.get_status_categories() if s]
        self.years = [str(y) for y in self.db.get_available_years()]
    
    def parse_query(self, query: str) -> Dict[str, Any]:
        parsed = {}
        q_lower = query.lower()
        
        # 1. Year detection
        self._detect_years(parsed, q_lower)
        
        # 2. Multiple states detection
        self._detect_states(parsed, q_lower)
        
        # 3. Status detection
        self._detect_status(parsed, q_lower)
        
        return parsed
    
    def _detect_years(self, parsed: Dict, query: str):
        """Detect single year or year range"""
        # Year range (2017-2020, 2017 to 2020)
        range_match = re.search(r"(\d{4})\s*(?:to|-)\s*(\d{4})", query)
        if range_match:
            parsed["year_from"] = int(range_match.group(1))
            parsed["year_to"] = int(range_match.group(2))
            return
        
        # Single year
        year_match = re.search(r"\b(20\d{2}|19\d{2})\b", query)
        if year_match:
            parsed["year"] = int(year_match.group(1))
    
    def _detect_states(self, parsed: Dict, query: str):
        """Detect one or multiple states"""
        found_states = []
        
        # Check for each state in query
        for state in self.states:
            if state in query:
                found_states.append(state.title())  # Convert back to title case
        
        # Handle multiple states
        if found_states:
            if len(found_states) == 1:
                parsed["state"] = found_states[0]  # Single state
            parsed["states"] = found_states  # Always store as list
    
    def _detect_status(self, parsed: Dict, query: str):
        """Detect status category"""
        for status in self.statuses:
            if status in query:
                parsed["status"] = status.title()
                break

# Simple usage example
if __name__ == "__main__":
    parser = QueryParser()
    
    # Test queries
    test_queries = [
        "Compare Delhi and Punjab groundwater",
        "Delhi vs Punjab 2020", 
        "Show groundwater data for Maharashtra 2017-2020",
        "Over-exploited areas in Tamil Nadu"
    ]
    
    for q in test_queries:
        result = parser.parse_query(q)
        print(f"Query: {q}")
        print(f"Parsed: {result}")
        print("-" * 50)