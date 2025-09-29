import matplotlib.pyplot as plt
from io import BytesIO
import base64
from typing import List, Dict

class SimpleVisualizer:
    def __init__(self):
        plt.rcParams['font.size'] = 10
        # Better colors
        self.colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3', '#54A0FF', '#5F27CD']
    
    def create_simple_chart(self, data: List[Dict], query: str = "", title: str = "Groundwater Data") -> str:
        if not data:
            return self._create_empty_chart("No data available")
        
        try:
            q_lower = query.lower()
            
            # Analyze data
            years_in_data = list(set([item.get('year', 0) for item in data]))
            states_in_data = list(set([item.get('state', '') for item in data]))
            
            # 1. DECIDE IF CHART IS NEEDED
            # Chart NOT needed for simple queries
            if (len(states_in_data) == 1 and len(years_in_data) == 1 and len(data) <= 2 and
                not any(word in q_lower for word in ['chart', 'graph', 'plot', 'bar', 'line'])):
                return self._create_simple_table(data, title)
            
            # 2. USER PREFERENCE DETECTION
            if 'bar' in q_lower or 'compare' in q_lower or 'vs' in q_lower or 'across' in q_lower:
                return self._create_bar_chart(data, title)
            elif 'line' in q_lower or 'trend' in q_lower or 'over time' in q_lower or 'historical' in q_lower:
                return self._create_line_chart(data, title)
            elif 'chart' in q_lower or 'graph' in q_lower or 'plot' in q_lower:
                if len(years_in_data) > 1:
                    return self._create_line_chart(data, title)
                else:
                    return self._create_bar_chart(data, title)
            
            # 3. AUTOMATIC DETECTION
            if len(years_in_data) > 1 or len(states_in_data) > 1:
                if len(years_in_data) > 1:
                    return self._create_line_chart(data, title)
                else:
                    return self._create_bar_chart(data, title)
            else:
                return self._create_simple_table(data, title)
                
        except Exception as e:
            return self._create_empty_chart(f"Error: {str(e)}")
    
    def _create_line_chart(self, data: List[Dict], title: str) -> str:
        """Line chart for multiple years"""
        fig, ax = plt.subplots(figsize=(12, 7))
        
        # Group by state
        states_data = {}
        for item in data:
            state = item.get('state', 'Unknown')
            if state not in states_data:
                states_data[state] = []
            states_data[state].append(item)
        
        # Plot each state
        for i, (state, state_data) in enumerate(states_data.items()):
            state_data.sort(key=lambda x: x.get('year', 0))
            years = [item.get('year', 0) for item in state_data]
            values = [item.get('stage_percent', 0) for item in state_data]
            
            color = self.colors[i % len(self.colors)]
            ax.plot(years, values, marker='o', linewidth=3, markersize=8, 
                   label=state, color=color)
        
        ax.set_xlabel('Year', fontsize=12, fontweight='bold')
        ax.set_ylabel('Stage of Extraction (%)', fontsize=12, fontweight='bold')
        ax.set_title(title, fontsize=14, fontweight='bold', pad=20)
        ax.legend()
        ax.grid(True, alpha=0.3)
        
        plt.tight_layout()
        return self._fig_to_base64(fig)
    
    def _create_bar_chart(self, data: List[Dict], title: str) -> str:
        """Bar chart for comparisons"""
        fig, ax = plt.subplots(figsize=(12, 7))
        
        states = [item.get('state', 'Unknown') for item in data]
        values = [item.get('stage_percent', 0) for item in data]
        
        # Assign colors
        colors = [self.colors[i % len(self.colors)] for i in range(len(states))]
        
        bars = ax.bar(states, values, color=colors, alpha=0.8)
        
        # Add value labels
        for bar in bars:
            height = bar.get_height()
            ax.text(bar.get_x() + bar.get_width()/2., height + 0.5,
                   f'{height:.1f}%', ha='center', va='bottom', fontweight='bold')
        
        ax.set_xlabel('States')
        ax.set_ylabel('Stage of Extraction (%)')
        ax.set_title(title)
        plt.xticks(rotation=45)
        ax.grid(True, alpha=0.3, axis='y')
        
        plt.tight_layout()
        return self._fig_to_base64(fig)
    
    def _create_simple_table(self, data: List[Dict], title: str) -> str:
        """Simple table for basic data display"""
        fig, ax = plt.subplots(figsize=(12, 4))
        
        # Hide axes
        ax.axis('tight')
        ax.axis('off')
        
        # Prepare table data
        table_data = []
        headers = ['State', 'Year', 'Resource (BCM)', 'Extraction (BCM)', 'Stage %']
        
        for item in data:
            row = [
                item.get('state', 'N/A'),
                str(item.get('year', 'N/A')),
                f"{item.get('resource_bcm', 0):.2f}",
                f"{item.get('extraction_bcm', 0):.2f}",
                f"{item.get('stage_percent', 0):.1f}%"
            ]
            table_data.append(row)
        
        # Create table
        table = ax.table(cellText=table_data, colLabels=headers, 
                        cellLoc='center', loc='center',
                        bbox=[0, 0, 1, 0.8])
        
        # Style table
        table.auto_set_font_size(False)
        table.set_fontsize(11)
        table.scale(1, 2)
        
        # Title
        ax.set_title(title, fontsize=14, fontweight='bold', pad=20)
        
        plt.tight_layout()
        return self._fig_to_base64(fig)
    
    def _create_empty_chart(self, message: str) -> str:
        """Empty chart with message"""
        fig, ax = plt.subplots(figsize=(8, 4))
        ax.text(0.5, 0.5, message, ha='center', va='center', 
               transform=ax.transAxes, fontsize=12)
        ax.set_facecolor('#f8f9fa')
        ax.set_xticks([])
        ax.set_yticks([])
        plt.tight_layout()
        return self._fig_to_base64(fig)
    
    def _fig_to_base64(self, fig) -> str:
        """Convert figure to base64"""
        buf = BytesIO()
        fig.savefig(buf, format='png', dpi=100, bbox_inches='tight')
        buf.seek(0)
        img_base64 = base64.b64encode(buf.getvalue()).decode('utf-8')
        plt.close(fig)
        return img_base64

# Utility function
def create_visualization_from_query(parsed_query: Dict, data: List[Dict], query: str = "") -> str:
    visualizer = SimpleVisualizer()
    
    # Create title
    title_parts = []
    if 'states' in parsed_query:
        title_parts.append(" vs ".join(parsed_query['states']))
    elif 'state' in parsed_query:
        title_parts.append(parsed_query['state'])
    
    if 'year' in parsed_query:
        title_parts.append(f"({parsed_query['year']})")
    if 'year_from' in parsed_query and 'year_to' in parsed_query:
        title_parts.append(f"({parsed_query['year_from']}-{parsed_query['year_to']})")
    
    title = "Groundwater Data " + " ".join(title_parts) if title_parts else "Groundwater Analysis"
    
    return visualizer.create_simple_chart(data, query, title)