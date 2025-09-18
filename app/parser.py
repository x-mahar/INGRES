import re
from typing import Dict, Any
from app.database import DatabaseHelper
from difflib import get_close_matches


class QueryParser:
    def __init__(self):
        self.db = DatabaseHelper()

        # Load possible values from DB
        self.states = [s.strip() for s in self.db.get_all_states()]
        self.statuses = [s.strip() for s in self.db.get_status_categories()]
        self.years = [str(y) for y in self.db.get_available_years()]
        print("States loaded from DB:", self.states)

        # Lowercase caches for faster comparisons
        self.states_lower = [s.lower() for s in self.states]
        self.statuses_lower = [s.lower() for s in self.statuses]

    def parse_query(self, query: str) -> Dict[str, Any]:
        parsed: Dict[str, Any] = {}
        q_lower = query.lower().strip()

        # Year range (e.g., 2017-2020 or 2017 to 2020)
        range_match = re.search(r"(\d{4})\s*(?:to|-)\s*(\d{4})", q_lower)
        if range_match:
            parsed["year_from"] = int(range_match.group(1))
            parsed["year_to"] = int(range_match.group(2))
        else:
            # Single year
            year_match = re.search(r"\b(19\d{2}|20\d{2})\b", q_lower)
            if year_match:
                parsed["year"] = int(year_match.group(1))

        # State (exact match)
        for idx, state in enumerate(self.states_lower):
            if state in q_lower:
                parsed["state"] = self.states[idx]
                break

        # Fuzzy state match if exact not found
        if "state" not in parsed:
            match = get_close_matches(q_lower, self.states_lower, n=1, cutoff=0.8)
            if match:
                idx = self.states_lower.index(match[0])
                parsed["state"] = self.states[idx]

        # Status (exact match)
        for idx, status in enumerate(self.statuses_lower):
            if status in q_lower:
                parsed["status"] = self.statuses[idx]
                break

        # Fuzzy status match
        if "status" not in parsed:
            match = get_close_matches(q_lower, self.statuses_lower, n=1, cutoff=0.8)
            if match:
                idx = self.statuses_lower.index(match[0])
                parsed["status"] = self.statuses[idx]

        return parsed


if __name__ == "__main__":
    parser = QueryParser()
    print("Ask me about groundwater (type 'exit' to quit)")
    print("Examples:")
    print("  'Show groundwater of Andhra Pradesh in 2020'")
    print("  'Groundwater status in Punjab from 2017 to 2020'")

    while True:
        q = input("\nYour query > ").strip()
        if q.lower() in ["exit", "quit"]:
            print("Goodbye")
            break

        parsed = parser.parse_query(q)
        print("Parsed query:", parsed)

        if parsed:
            results = parser.db.query_groundwater_data(parsed)
            if results:
                print("Results:")
                for r in results:
                    print(r)
            else:
                print("No data found.")
        else:
            print("Could not understand your query.")
