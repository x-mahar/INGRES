# query_handler.py - Intelligent query router
from typing import Dict, Any, Optional, Tuple
from app.database import DatabaseHelper
from app.visualizer import GroundwaterVisualizer
from app.llm_retriever import search_faiss, ask_llm_ollama
import re


class QueryIntent:
    """Query intent types"""
    DATABASE = "database"  # Query groundwater data from DB
    LLM = "llm"  # General knowledge question
    VISUALIZATION = "visualization"  # Request for chart/graph
    HYBRID = "hybrid"  # Database query + visualization


class SmartQueryHandler:
    def __init__(self, db: DatabaseHelper, visualizer: GroundwaterVisualizer,
                 faiss_index=None, faiss_metadata=None, faiss_model=None):
        self.db = db
        self.visualizer = visualizer
        self.faiss_index = faiss_index
        self.faiss_metadata = faiss_metadata
        self.faiss_model = faiss_model

    def detect_intent(self, query: str) -> Tuple[str, Optional[str], Optional[str]]:
        """
        Detect user intent from query

        Returns:
            (intent_type, chart_type, metric)
        """
        q_lower = query.lower()

        # Visualization keywords
        viz_keywords = [
            'show', 'display', 'visualize', 'plot', 'graph', 'chart',
            'draw', 'create', 'generate', 'illustrate', 'picture'
        ]

        # Chart type keywords
        chart_keywords = {
            'bar': ['bar', 'column', 'bar chart', 'bar graph'],
            'line': ['line', 'trend', 'line chart', 'line graph', 'time series', 'over time', 'timeline'],
            'heatmap': ['heatmap', 'heat map', 'matrix', 'color map']
        }

        # LLM question keywords (general knowledge)
        llm_keywords = [
            'what is', 'what are', 'define', 'explain', 'describe',
            'how does', 'how do', 'why', 'tell me about', 'difference between',
            'meaning of', 'concept of', 'what does', 'can you explain'
        ]

        # Database query keywords (specific data)
        db_keywords = [
            'in delhi', 'in uttarakhand', 'district', 'state',
            'compare', 'versus', 'vs', '20', 'year', 'data for',
            'level in', 'status of', 'extraction in', 'rainfall in'
        ]

        # Check for visualization request
        has_viz_keyword = any(keyword in q_lower for keyword in viz_keywords)

        # Detect chart type
        chart_type = None
        for ctype, keywords in chart_keywords.items():
            if any(keyword in q_lower for keyword in keywords):
                chart_type = ctype
                break

        # If no explicit chart type, infer from query
        if has_viz_keyword and not chart_type:
            if any(word in q_lower for word in ['trend', 'over time', 'from', 'to']):
                chart_type = 'line'
            else:
                chart_type = 'bar'

        # Check for LLM questions (general knowledge)
        is_llm_question = any(keyword in q_lower for keyword in llm_keywords)

        # Check for database query (specific data request)
        is_db_query = any(keyword in q_lower for keyword in db_keywords)

        # Detect metric
        metric = self._detect_metric(q_lower)

        # Determine intent
        if has_viz_keyword or chart_type:
            # User explicitly wants visualization
            return QueryIntent.HYBRID, chart_type, metric
        elif is_llm_question and not is_db_query:
            # General knowledge question
            return QueryIntent.LLM, None, None
        elif is_db_query:
            # Database query
            return QueryIntent.DATABASE, None, metric
        else:
            # Default to database query
            return QueryIntent.DATABASE, None, metric

    def _detect_metric(self, query: str) -> Optional[str]:
        """Detect which metric user is asking about"""
        metric_keywords = {
            'rainfall': ['rainfall', 'rain', 'precipitation'],
            'recharge': ['recharge', 'groundwater recharge', 'replenishment'],
            'extraction': ['extraction', 'usage', 'utilization', 'consumption', 'withdrawal', 'pumping'],
            'stage': ['stage', 'extraction stage', 'exploitation', 'stress level'],
            'availability': ['availability', 'available', 'future use', 'remaining'],
        }

        for metric, keywords in metric_keywords.items():
            if any(keyword in query for keyword in keywords):
                return metric

        return None

    def handle_query(self, user_query: str, parsed_params: Dict[str, Any]) -> Dict[str, Any]:
        """
        Main handler - routes query to appropriate service

        Args:
            user_query: Original user query
            parsed_params: Parsed parameters from QueryParser

        Returns:
            Unified response with appropriate data/visualization/answer
        """
        # Detect intent
        intent, chart_type, metric = self.detect_intent(user_query)

        print(f"🎯 Detected Intent: {intent}, Chart: {chart_type}, Metric: {metric}")

        if intent == QueryIntent.LLM:
            # Handle general knowledge questions with LLM
            return self._handle_llm_query(user_query)

        elif intent == QueryIntent.HYBRID:
            # Database query + visualization
            return self._handle_hybrid_query(user_query, parsed_params, chart_type, metric)

        else:  # DATABASE
            # Database query only
            return self._handle_database_query(user_query, parsed_params)

    def _handle_llm_query(self, query: str) -> Dict[str, Any]:
        """Handle general knowledge questions using LLM"""
        if not self.faiss_index:
            return {
                "query": query,
                "intent": "llm",
                "response": "I can answer questions about groundwater data from the database. For general knowledge questions, please run data_ingest.py to enable the LLM feature.",
                "llm_available": False
            }

        try:
            # Search relevant document chunks
            context_chunks = search_faiss(
                query,
                self.faiss_index,
                self.faiss_metadata,
                self.faiss_model,
                top_k=5
            )

            if not context_chunks:
                return {
                    "query": query,
                    "intent": "llm",
                    "response": "I couldn't find relevant information about that in the documents.",
                    "sources": []
                }

            # Get LLM response
            llm_response = ask_llm_ollama(query, context_chunks, model_name="mistral")

            return {
                "query": query,
                "intent": "llm",
                "response": llm_response,
                "response_type": "knowledge",
                "sources": [
                    {
                        "preview": chunk["chunk"][:150] + "...",
                        "relevance": round(chunk["score"], 3)
                    }
                    for chunk in context_chunks[:2]
                ]
            }

        except Exception as e:
            print(f"LLM Error: {e}")
            return {
                "query": query,
                "intent": "llm",
                "response": f"Error processing LLM query: {str(e)}",
                "error": True
            }

    def _handle_database_query(self, query: str, parsed_params: Dict) -> Dict[str, Any]:
        """Handle database queries"""
        if not parsed_params:
            return {
                "query": query,
                "intent": "database",
                "error": "Could not understand the query. Please specify a location and year.",
                "suggestions": [
                    "What is the groundwater level in Delhi 2023?",
                    "Show rainfall in Dehradun district",
                    "Compare Delhi and Uttarakhand"
                ]
            }

        try:
            results = self.db.query_groundwater_data(parsed_params)

            if not results:
                return {
                    "query": query,
                    "intent": "database",
                    "response": "No data found for the specified criteria.",
                    "data_count": 0
                }

            # Format natural language response
            natural_response = self._format_natural_response(query, results, parsed_params)

            return {
                "query": query,
                "intent": "database",
                "response": natural_response,
                "response_type": "data",
                "data_count": len(results),
                "summary": self._generate_summary(results, parsed_params)
            }

        except Exception as e:
            print(f"Database Error: {e}")
            return {
                "query": query,
                "intent": "database",
                "response": f"Error querying database: {str(e)}",
                "error": True
            }

    def _handle_hybrid_query(
            self, query: str, parsed_params: Dict,
            chart_type: Optional[str], metric: Optional[str]
    ) -> Dict[str, Any]:
        """Handle database query + visualization"""

        # Return early if query parameters are missing
        if not parsed_params:
            return {
                "query": query,
                "intent": "hybrid",
                "error": "Could not understand the query. Please specify a location.",
                "suggestions": [
                    "Show rainfall chart for Delhi 2023",
                    "Plot extraction trend in Dehradun from 2020 to 2023"
                ]
            }

        try:
            results = self.db.query_groundwater_data(parsed_params)

            if not results:
                return {
                    "query": query,
                    "intent": "hybrid",
                    "response": "No data found for visualization.",
                    "data_count": 0
                }

            # Determine metric if not provided
            if not metric:
                metric = parsed_params.get("metrics", ["extraction"])[0]

            # Determine chart type if not provided
            if not chart_type:
                chart_type = "line" if len(set(r.get("calendar_year") for r in results)) > 1 else "bar"

            # Adjust chart type for large datasets
            if len(results) > 5:
                chart_type = "bar"

            # Generate visualization
            image = None
            viz_error = None
            try:
                if chart_type == "bar":
                    image = self.visualizer.create_comparison_chart(results, metric, "bar")
                elif chart_type == "line":
                    years = set(r.get("calendar_year") for r in results)
                    if len(years) > 1:
                        image = self.visualizer.create_trend_chart(results, [metric])
                    else:
                        # fallback to bar chart
                        image = self.visualizer.create_comparison_chart(results, metric, "bar")
                        chart_type = "bar"
                elif chart_type == "heatmap":
                    image = self.visualizer.create_district_heatmap(results, metric)

                # If visualization failed, try an alternative metric
                if not image:
                    if metric == "extraction":
                        alternative_metric = "stage"
                        image = self.visualizer.create_comparison_chart(results, alternative_metric, "bar")
                        if image:
                            metric = alternative_metric
                            viz_error = None
                        else:
                            viz_error = f"Visualization data unavailable for metrics: {metric} or {alternative_metric}"
                    else:
                        viz_error = f"Could not generate {chart_type} chart for {metric}"

            except Exception as e:
                import traceback
                traceback.print_exc()
                viz_error = str(e)

            return {
                "query": query,
                "intent": "hybrid",
                "chart_type": chart_type,
                "metric": metric,
                "data_count": len(results),
                "image": image,
                "error": viz_error
            }

        except Exception as db_ex:
            import traceback
            traceback.print_exc()
            return {
                "query": query,
                "intent": "hybrid",
                "error": f"Database query failed: {db_ex}"
            }

    def _format_natural_response(self, query: str, results: list, parsed: Dict) -> str:
        """Convert query results into natural language response"""
        if not results:
            return "No data found for your query."

        # Check if we have multiple districts/locations
        unique_districts = set(r.get("DISTRICT") for r in results if r.get("DISTRICT"))
        unique_states = set(r.get("STATE") for r in results if r.get("STATE"))

        # If multiple districts, provide summary instead of single district detail
        if len(unique_districts) > 1:
            return self._format_multi_district_response(results, parsed)

        # Single location - detailed response
        data = results[0]
        state = data.get("STATE", "")
        district = data.get("DISTRICT", "")
        year = data.get("calendar_year", "")

        extraction_stage = self.db.get_normalized_value(data, "Stage of Ground Water Extraction (%) - Total")
        availability = self.db.get_normalized_value(data,
                                                    "Net Annual Ground Water Availability for Future Use (ham) - Total")
        annual_recharge = self.db.get_normalized_value(data, "Annual Ground water Recharge (ham) - Total")
        rainfall = self.db.get_normalized_value(data, "Rainfall (mm)")

        domestic = self.db.get_normalized_value(data, "Ground Water Extraction for all uses (ha.m) - Domestic")
        irrigation = self.db.get_normalized_value(data, "Ground Water Extraction for all uses (ha.m) - Irrigation")
        total_extraction = self.db.get_normalized_value(data, "Ground Water Extraction for all uses (ha.m)")

        # For state-level query without specific district
        location = f"{state}" if not district or district == "None" else f"{district} district, {state}"

        response = f"📊 Groundwater Status for {location} in {year}:\n\n"

        if extraction_stage:
            response += f"💧 Extraction Stage: {extraction_stage:.2f}%\n"
            if extraction_stage < 70:
                response += "✅ Status: Safe\n\n"
            elif extraction_stage < 90:
                response += "⚠️ Status: Semi-critical\n\n"
            else:
                response += "❌ Status: Critical/Over-exploited\n\n"

        if total_extraction:
            response += f"📉 Total Extraction: {total_extraction:,.2f} hectare-meters\n"
            if domestic or irrigation:
                response += f"   - Domestic: {domestic:,.2f} ham\n" if domestic else ""
                response += f"   - Irrigation: {irrigation:,.2f} ham\n" if irrigation else ""

        if annual_recharge:
            response += f"\n🔄 Annual Recharge: {annual_recharge:,.2f} ham\n"

        if availability:
            response += f"💰 Available for Future: {availability:,.2f} ham\n"

        if rainfall:
            response += f"🌧️ Annual Rainfall: {rainfall:.2f} mm\n"

        return response

    def _format_multi_district_response(self, results: list, parsed: Dict) -> str:
        """Format response when multiple districts are returned"""
        state = results[0].get("STATE", "")
        year = results[0].get("calendar_year", "")

        response = f"📊 Groundwater Summary for {state} in {year} ({len(results)} districts):\n\n"

        # Calculate totals and averages
        total_extraction = 0
        total_recharge = 0
        total_rainfall = 0
        count_rainfall = 0
        critical_districts = []
        safe_districts = []

        for r in results:
            district = r.get("DISTRICT", "")

            # Use the db helper method to get normalized values
            stage = self.db.get_normalized_value(r, "Stage of Ground Water Extraction (%)") or \
                    self.db.get_normalized_value(r, "Stage of Ground Water Extraction (%) - Total")

            extraction = self.db.get_normalized_value(r, "Ground Water Extraction for all uses (ha.m)") or \
                         self.db.get_normalized_value(r, "Ground Water Extraction for all uses (ha.m) - Total")

            recharge = self.db.get_normalized_value(r, "Annual Ground water Recharge (ham)") or \
                       self.db.get_normalized_value(r, "Annual Ground water Recharge (ham) - Total")

            rainfall = self.db.get_normalized_value(r, "Rainfall (mm)") or \
                       self.db.get_normalized_value(r, "Rainfall (mm) - Total")

            # Accumulate totals
            if extraction and extraction > 0:
                total_extraction += extraction
            if recharge and recharge > 0:
                total_recharge += recharge
            if rainfall and rainfall > 0:
                total_rainfall += rainfall
                count_rainfall += 1

            # Categorize districts
            if stage:
                if stage >= 90:
                    critical_districts.append(f"{district} ({stage:.1f}%)")
                elif stage < 70:
                    safe_districts.append(f"{district} ({stage:.1f}%)")

        avg_rainfall = total_rainfall / count_rainfall if count_rainfall > 0 else 0

        response += f"📈 Total Extraction: {total_extraction:,.0f} ham\n"
        response += f"🔄 Total Recharge: {total_recharge:,.0f} ham\n"
        response += f"🌧️ Average Rainfall: {avg_rainfall:.1f} mm\n\n"

        if critical_districts:
            response += f"⚠️ Critical/Over-exploited Districts ({len(critical_districts)}):\n"
            for dist in critical_districts[:5]:
                response += f"   • {dist}\n"
            if len(critical_districts) > 5:
                response += f"   ... and {len(critical_districts) - 5} more\n"
            response += "\n"

        if safe_districts:
            response += f"✅ Safe Districts ({len(safe_districts)}):\n"
            for dist in safe_districts[:5]:
                response += f"   • {dist}\n"
            if len(safe_districts) > 5:
                response += f"   ... and {len(safe_districts) - 5} more\n"

        return response

    def _generate_summary(self, results: list, parsed: Dict) -> Dict[str, Any]:
        """Generate summary of results"""
        return {
            "total_records": len(results),
            "states": list(set(r.get("STATE") for r in results if r.get("STATE"))),
            "districts": list(set(r.get("DISTRICT") for r in results if r.get("DISTRICT"))),
            "years": sorted(list(set(r.get("calendar_year") for r in results if r.get("calendar_year"))))
        }