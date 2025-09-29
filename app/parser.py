# parser.py - Updated to handle both NC and C aquifer types
import re
from typing import Dict, Any, List
from app.database import DatabaseHelper


class QueryParser:
    def __init__(self):
        self.db = DatabaseHelper()
        self.states = [s.lower() for s in self.db.get_all_states() if s]
        self.districts = [d.lower() for d in self.db.get_all_districts() if d]
        self.years = [str(y) for y in self.db.get_available_years()]

    def parse_query(self, query: str) -> Dict[str, Any]:
        parsed = {}
        q_lower = query.lower()

        # 1. Year detection
        self._detect_years(parsed, q_lower)

        # 2. State detection
        self._detect_states(parsed, q_lower)

        # 3. District detection
        self._detect_districts(parsed, q_lower)

        # 4. Metric/field detection
        self._detect_metrics(parsed, q_lower)

        # 5. Comparison detection
        self._detect_comparison(parsed, q_lower)

        return parsed

    def _detect_years(self, parsed: Dict, query: str):
        """Detect single year or year range"""
        # Year range (2022-2024, 2022 to 2024)
        range_match = re.search(r"(\d{4})\s*(?:to|-)\s*(\d{4})", query)
        if range_match:
            parsed["year_from"] = int(range_match.group(1))
            parsed["year_to"] = int(range_match.group(2))
            return

        # Assessment year format (2022-23, 2024-25)
        assessment_match = re.search(r"(\d{4})-(\d{2})", query)
        if assessment_match:
            parsed["assessment_year"] = f"{assessment_match.group(1)}-20{assessment_match.group(2)}"
            return

        # Single year
        year_match = re.search(r"\b(20\d{2})\b", query)
        if year_match:
            parsed["calendar_year"] = int(year_match.group(1))

    def _detect_states(self, parsed: Dict, query: str):
        """Detect one or multiple states"""
        found_states = []

        # Check for each state in query
        for state in self.states:
            if state in query:
                found_states.append(state.upper())  # Store as uppercase to match DB

        # Handle multiple states
        if found_states:
            if len(found_states) == 1:
                parsed["state"] = found_states[0]  # Single state
            parsed["states"] = found_states  # Always store as list for comparison

    def _detect_districts(self, parsed: Dict, query: str):
        """Detect one or multiple districts"""
        found_districts = []

        # Check for each district in query
        for district in self.districts:
            if district in query:
                found_districts.append(district.upper())  # Store as uppercase to match DB

        if found_districts:
            if len(found_districts) == 1:
                parsed["district"] = found_districts[0]
            parsed["districts"] = found_districts

    def _detect_metrics(self, parsed: Dict, query: str):
        """Detect which metrics/parameters user is asking about"""
        metrics = {
            "rainfall": ["rainfall", "rain", "precipitation"],
            "recharge": ["recharge", "groundwater recharge", "gw recharge"],
            "extraction": ["extraction", "usage", "utilization", "consumption", "withdrawal"],
            "stage": ["stage", "extraction stage", "exploitation", "stress"],
            "availability": ["availability", "available", "future use"],
            "resource": ["resource", "total resource"],
            "canals": ["canal", "canals", "canal recharge"],
        }

        found_metrics = []
        for metric_key, keywords in metrics.items():
            if any(keyword in query for keyword in keywords):
                found_metrics.append(metric_key)

        if found_metrics:
            parsed["metrics"] = found_metrics

    def _detect_comparison(self, parsed: Dict, query: str):
        """Detect if user wants to compare multiple entities"""
        comparison_keywords = ["compare", "vs", "versus", "difference", "between"]
        if any(keyword in query for keyword in comparison_keywords):
            parsed["comparison"] = True


# Test the parser
if __name__ == "__main__":
    parser = QueryParser()

    # Test queries
    test_queries = [
        "Compare Delhi and Uttarakhand groundwater in 2023",
        "Show rainfall for Dehradun district",
        "What is the extraction stage in Haridwar?",
        "Delhi vs Uttarakhand groundwater availability",
        "Compare Central and North districts in Delhi 2022"
    ]

    for q in test_queries:
        result = parser.parse_query(q)
        print(f"Query: {q}")
        print(f"Parsed: {result}")
        print("-" * 50)