# visualizer.py - Visualization helper for groundwater data
import matplotlib.pyplot as plt
import pandas as pd
from typing import List, Dict, Any
import io
import base64


class GroundwaterVisualizer:
    def __init__(self):
        self.db_helper = None  # Will be injected

    def create_comparison_chart(self, data: List[Dict], metric: str, chart_type: str = "bar"):
        """Create comparison charts for groundwater data"""
        if not data:
            return None

        df = pd.DataFrame(data)

        # Determine the grouping column (STATE or DISTRICT)
        group_col = "DISTRICT" if "DISTRICT" in df.columns and df["DISTRICT"].notna().any() else "STATE"

        # Get the appropriate field name (handle both NC and C)
        value_col = self._get_metric_field(df, metric)

        if value_col not in df.columns:
            return None

        # Create the chart
        fig, ax = plt.subplots(figsize=(10, 6))

        if chart_type == "bar":
            df.plot(x=group_col, y=value_col, kind='bar', ax=ax, color='steelblue')
        elif chart_type == "line":
            df.plot(x='calendar_year', y=value_col, kind='line', ax=ax, marker='o')

        ax.set_title(f"{metric.title()} Comparison")
        ax.set_ylabel(value_col)
        ax.grid(True, alpha=0.3)
        plt.xticks(rotation=45, ha='right')
        plt.tight_layout()

        # Convert to base64 for web display
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=150, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()

        return f"data:image/png;base64,{image_base64}"

    def create_trend_chart(self, data: List[Dict], metrics: List[str]):
        """Create time series trend chart"""
        if not data:
            return None

        df = pd.DataFrame(data)

        # Ensure we have calendar_year column
        if 'calendar_year' not in df.columns:
            print("Error: No calendar_year column in data")
            return None

        df = df.sort_values('calendar_year')

        # Check if we have actual year data
        if df['calendar_year'].isna().all():
            print("Error: All calendar_year values are null")
            return None

        fig, ax = plt.subplots(figsize=(12, 6))

        # Plot each metric
        plotted_any = False
        for metric in metrics:
            value_col = self._get_metric_field(df, metric)
            if value_col in df.columns:
                # Filter out null values
                plot_df = df[df[value_col].notna()].copy()
                if len(plot_df) > 0:
                    ax.plot(plot_df['calendar_year'], plot_df[value_col],
                            marker='o', label=metric.title(), linewidth=2, markersize=8)
                    plotted_any = True
                else:
                    print(f"No non-null values for {metric} ({value_col})")
            else:
                print(f"Column {value_col} not found for metric {metric}")

        if not plotted_any:
            print("Error: No data was plotted")
            plt.close()
            return None

        # Set labels and title
        ax.set_xlabel('Year', fontsize=12)
        ax.set_ylabel('Value', fontsize=12)
        ax.set_title('Groundwater Trends Over Time', fontsize=14, fontweight='bold')

        # Format x-axis to show years as integers
        ax.xaxis.set_major_locator(plt.MaxNLocator(integer=True))

        # Add legend and grid
        ax.legend(loc='best')
        ax.grid(True, alpha=0.3)

        plt.tight_layout()

        # Convert to base64
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=150, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()

        return f"data:image/png;base64,{image_base64}"

    def _get_metric_field(self, df: pd.DataFrame, metric: str) -> str:
        """Get the appropriate field name for a metric, handling NC/C variants"""
        metric_map = {
            "rainfall": "Rainfall (mm)",
            "extraction": "Ground Water Extraction for all uses (ha.m)",
            "stage": "Stage of Ground Water Extraction (%)",
            "recharge": "Annual Ground water Recharge (ham)",
            "availability": "Net Annual Ground Water Availability for Future Use (ham)"
        }

        base_field = metric_map.get(metric, "")

        # Try different suffix combinations
        possible_fields = [
            f"{base_field} - Total - Total",
            f"{base_field} - C - Total",
            f"{base_field} - NC - Total",
            f"{base_field} - Total - C",
            f"{base_field} - Total - NC",
            f"{base_field} - C",
            f"{base_field} - NC",
            f"{base_field} - Total",
            base_field
        ]

        for field in possible_fields:
            if field in df.columns:
                return field

        # Debug: print available columns if no match
        print(f"Could not find field for metric '{metric}'")
        print(f"Looking for patterns of: {base_field}")
        print(f"Available columns containing '{metric}': {[col for col in df.columns if metric in col.lower()]}")

        return base_field

    def create_district_heatmap(self, data: List[Dict], metric: str):
        """Create heatmap for district-level data"""
        if not data:
            return None

        df = pd.DataFrame(data)
        value_col = self._get_metric_field(df, metric)

        if 'DISTRICT' not in df.columns or value_col not in df.columns:
            return None

        # Pivot for heatmap
        pivot_df = df.pivot_table(
            values=value_col,
            index='DISTRICT',
            columns='calendar_year',
            aggfunc='first'
        )

        fig, ax = plt.subplots(figsize=(10, 8))
        im = ax.imshow(pivot_df.values, cmap='YlOrRd', aspect='auto')

        # Set ticks
        ax.set_xticks(range(len(pivot_df.columns)))
        ax.set_yticks(range(len(pivot_df.index)))
        ax.set_xticklabels(pivot_df.columns)
        ax.set_yticklabels(pivot_df.index)

        plt.setp(ax.get_xticklabels(), rotation=45, ha="right")

        # Add colorbar
        plt.colorbar(im, ax=ax)
        ax.set_title(f"{metric.title()} by District and Year")
        plt.tight_layout()

        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=150, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()

        return f"data:image/png;base64,{image_base64}"


# Helper function
def get_visualizer():
    return GroundwaterVisualizer()