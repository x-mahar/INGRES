# database.py - Updated to handle both NC and C field suffixes
from pymongo import MongoClient
from typing import List, Dict, Any, Optional


class DatabaseHelper:
    def __init__(self, db_uri="mongodb://localhost:27017/",
                 db_name="ingres_bot", collection_name="groundwater_state"):
        self.client = MongoClient(db_uri)
        self.db = self.client[db_name]
        self.col = self.db[collection_name]

    def query_groundwater_data(self, params: Dict[str, Any]) -> List[Dict]:
        """Query with support for multiple states, districts, years, and metrics"""
        query = self._build_query(params)
        projection = self._build_projection(params)

        # Execute query and remove MongoDB _id field
        results = list(self.col.find(query, projection))
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in results]

    def _build_query(self, params: Dict) -> Dict:
        """Build MongoDB query from parameters"""
        query = {}

        # Handle states (multiple states support)
        if "states" in params and params["states"]:
            query["STATE"] = {"$in": params["states"]}
        elif "state" in params and params["state"]:
            query["STATE"] = params["state"]

        # Handle districts (multiple districts support)
        if "districts" in params and params["districts"]:
            query["DISTRICT"] = {"$in": params["districts"]}
        elif "district" in params and params["district"]:
            query["DISTRICT"] = params["district"]

        # Handle years
        self._add_year_filter(query, params)

        return query

    def _add_year_filter(self, query: Dict, params: Dict):
        """Add year filters to query"""
        # Assessment year (e.g., "2022-2023")
        if "assessment_year" in params and params["assessment_year"]:
            query["assessment_year"] = params["assessment_year"]

        # Calendar year (single year)
        elif "calendar_year" in params and params["calendar_year"]:
            query["calendar_year"] = int(params["calendar_year"])

        # Year range
        elif "year_from" in params or "year_to" in params:
            year_query = {}
            if "year_from" in params:
                year_query["$gte"] = int(params["year_from"])
            if "year_to" in params:
                year_query["$lte"] = int(params["year_to"])
            query["calendar_year"] = year_query

    # def _build_projection(self, params: Dict) -> Optional[Dict]:
    #     """Build field projection based on requested metrics - handles both NC and C suffixes"""
    #     if "metrics" not in params or not params["metrics"]:
    #         return None  # Return all fields
    #
    #     # Map metric names to field patterns (without NC/C suffix)
    #     metric_field_patterns = {
    #         "rainfall": ["Rainfall (mm)"],
    #         "recharge": [
    #             "Ground Water Recharge (ham) - Rainfall Recharge",
    #             "Annual Ground water Recharge (ham) - Total"
    #         ],
    #         "extraction": [
    #             "Ground Water Extraction for all uses (ha.m) - Domestic",
    #             "Ground Water Extraction for all uses (ha.m) - Industrial",
    #             "Ground Water Extraction for all uses (ha.m) - Irrigation",
    #             "Ground Water Extraction for all uses (ha.m)"
    #         ],
    #         "stage": [
    #             "Stage of Ground Water Extraction (%) - Total"
    #         ],
    #         "availability": [
    #             "Annual Extractable Ground water Resource (ham) - Total",
    #             "Net Annual Ground Water Availability for Future Use (ham) - Total"
    #         ],
    #         "resource": [
    #             "Total Ground Water Availability in the area (ham) - Other Parameters Present - Fresh"
    #         ],
    #         "canals": [
    #             "Ground Water Recharge (ham) - Canals"
    #         ]
    #     }
    #
    #     # Always include STATE, DISTRICT, and year fields
    #     projection = {
    #         "STATE": 1,
    #         "DISTRICT": 1,
    #         "assessment_year": 1,
    #         "calendar_year": 1
    #     }
    #
    #     # Add requested metric fields (with both NC and C variations)
    #     for metric in params["metrics"]:
    #         if metric in metric_field_patterns:
    #             for pattern in metric_field_patterns[metric]:
    #                 # Add both NC and C versions
    #                 projection[f"{pattern} - NC"] = 1
    #                 projection[f"{pattern} - C"] = 1
    #                 projection[f"{pattern} - Total"] = 1
    #
    #     return projection if len(projection) > 4 else None

    def _build_projection(self, params: Dict) -> Optional[Dict]:
        """Build field projection based on requested metrics - handles both NC and C suffixes"""
        # Return all fields to avoid field name truncation issues
        # Projection optimization can be added later if needed for performance
        return None

    def get_normalized_value(self, doc: Dict, field_base: str) -> Any:
        """Get value from either NC or C field variant"""
        # Try NC first (Delhi), then C (Uttarakhand), then Total
        nc_field = f"{field_base} - NC"
        c_field = f"{field_base} - C"
        total_field = f"{field_base} - Total"

        return doc.get(nc_field) or doc.get(c_field) or doc.get(total_field)

    def get_all_states(self) -> List[str]:
        """Get all unique states from the database"""
        states = self.col.distinct("STATE", {"STATE": {"$ne": None}})
        return [s for s in states if s]

    def get_all_districts(self) -> List[str]:
        """Get all unique districts from the database"""
        districts = self.col.distinct("DISTRICT", {"DISTRICT": {"$ne": None}})
        return [d for d in districts if d]

    def get_available_years(self) -> List[int]:
        """Get all available calendar years"""
        years = self.col.distinct("calendar_year", {"calendar_year": {"$ne": None}})
        return sorted([int(y) for y in years if y])

    def get_assessment_years(self) -> List[str]:
        """Get all available assessment years (e.g., 2022-2023)"""
        years = self.col.distinct("assessment_year", {"assessment_year": {"$ne": None}})
        return sorted([y for y in years if y])

    def get_district_summary(self, state: str, year: int) -> List[Dict]:
        """Get summary of all districts for a given state and year"""
        query = {
            "STATE": state.upper(),
            "calendar_year": year,
            "DISTRICT": {"$ne": None}
        }

        results = list(self.col.find(query))

        # Normalize the data to handle both NC and C variants
        normalized = []
        for doc in results:
            normalized_doc = {
                "DISTRICT": doc.get("DISTRICT"),
                "STATE": doc.get("STATE"),
                "stage": self.get_normalized_value(doc, "Stage of Ground Water Extraction (%) - Total"),
                "availability": self.get_normalized_value(doc,
                                                          "Net Annual Ground Water Availability for Future Use (ham) - Total"),
                "extraction": self.get_normalized_value(doc, "Ground Water Extraction for all uses (ha.m)")
            }
            normalized.append(normalized_doc)

        return normalized

    def compare_states(self, states: List[str], year: int) -> List[Dict]:
        """Compare multiple states"""
        query = {
            "STATE": {"$in": [s.upper() for s in states]},
            "calendar_year": year,
            "DISTRICT": None  # Get state-level summary
        }

        results = list(self.col.find(query))
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in results]

    def compare_districts(self, state: str, districts: List[str], year: int) -> List[Dict]:
        """Compare multiple districts within a state"""
        query = {
            "STATE": state.upper(),
            "DISTRICT": {"$in": [d.upper() for d in districts]},
            "calendar_year": year
        }

        results = list(self.col.find(query))
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in results]

    def get_trend_data(self, state: str, district: str, year_from: int, year_to: int) -> List[Dict]:
        """Get trend data for a specific district over multiple years"""
        query = {
            "STATE": state.upper(),
            "DISTRICT": district.upper(),
            "calendar_year": {"$gte": year_from, "$lte": year_to}
        }

        results = list(self.col.find(query).sort("calendar_year", 1))
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in results]

    def close(self):
        """Close database connection"""
        self.client.close()


# Simple instance creator
def get_database_helper():
    return DatabaseHelper()