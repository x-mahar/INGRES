# database.py - Simple version
from pymongo import MongoClient
from typing import List, Dict, Any

class DatabaseHelper:
    def __init__(self, db_uri="mongodb://localhost:27017/", 
                 db_name="ingres_bot", collection_name="groundwater_state"):
        self.client = MongoClient(db_uri)
        self.collection = self.client[db_name][collection_name]
    
    def query_groundwater_data(self, params: Dict[str, Any]) -> List[Dict]:
        """Simple query with multiple states support"""
        query = self._build_query(params)
        
        # Execute query and remove MongoDB _id field
        results = list(self.collection.find(query))
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in results]
    
    def _build_query(self, params: Dict) -> Dict:
        """Build MongoDB query from parameters"""
        query = {}
        
        # Handle states (multiple states support)
        if "states" in params and params["states"]:
            query["state"] = {"$in": params["states"]}
        elif "state" in params and params["state"]:
            query["state"] = params["state"]
        
        # Handle years
        self._add_year_filter(query, params)
        
        # Handle status
        if "status" in params and params["status"]:
            query["status"] = params["status"]
        
        return query
    
    def _add_year_filter(self, query: Dict, params: Dict):
        """Add year filters to query"""
        if "year" in params and params["year"]:
            query["year"] = int(params["year"])
        elif "year_from" in params or "year_to" in params:
            year_query = {}
            if "year_from" in params:
                year_query["$gte"] = int(params["year_from"])
            if "year_to" in params:
                year_query["$lte"] = int(params["year_to"])
            query["year"] = year_query
    
    def get_all_states(self) -> List[str]:
        """Get all unique states"""
        return self.collection.distinct("state")
    
    def get_status_categories(self) -> List[str]:
        """Get all unique status categories"""
        return [s for s in self.collection.distinct("status") if s]
    
    def get_available_years(self) -> List[int]:
        """Get all available years"""
        return sorted(self.collection.distinct("year"))
    
    def close(self):
        """Close database connection"""
        self.client.close()

# Simple instance creator
def get_database_helper():
    return DatabaseHelper()