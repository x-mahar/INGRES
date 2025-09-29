from pymongo import MongoClient, ASCENDING
import json

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017")
db = client["ingres_bot"]
col = db["groundwater_state"]

# Drop any existing problematic indexes
try:
    col.drop_index("STATE_1_DISTRICT_1_assessment_year_1")
    print("Dropped existing index")
except Exception as e:
    print(f"No existing index to drop: {e}")

try:
    col.drop_index("state_district_year_unique")
    print("Dropped existing unique index")
except Exception as e:
    print(f"No unique index to drop: {e}")

# List of JSON files to process
json_files = [
    "data/Delhi_2021-22.json",
    "data/Delhi_2022-23.json",
    "data/Delhi_2023-24.json",
    "data/Delhi_2024-25.json",
    "data/UK_2021-22.json",
    "data/UK_2022-23.json",
    "data/UK_2023-24.json",
    "data/UK_2024-25.json",
    "data/Kerala_2021-22.json",
    "data/Kerala_2022-23.json",
    "data/Kerala_2023-24.json",
    "data/Kerala_2024-25.json",
    "data/Mizoram_2021-22.json",
    "data/Mizoram_2022-23.json",
    "data/Mizoram_2023-24.json",
    "data/Mizoram_2024-25.json"
]

# Process each file
for file_path in json_files:
    print(f"\nProcessing {file_path}...")

    with open(file_path, "r", encoding="utf-8") as f:
        data = json.load(f)

        inserted_count = 0
        updated_count = 0
        skipped_count = 0

        for doc in data:
            # Skip summary rows where STATE is null
            if doc.get("STATE") is None:
                skipped_count += 1
                continue

            # Upsert based on STATE, DISTRICT, and assessment_year
            result = col.update_one(
                {
                    "STATE": doc["STATE"],
                    "DISTRICT": doc["DISTRICT"],
                    "assessment_year": doc["assessment_year"]
                },
                {"$set": doc},
                upsert=True
            )

            if result.upserted_id:
                inserted_count += 1
            else:
                updated_count += 1

        print(f"  Inserted: {inserted_count} | Updated: {updated_count} | Skipped: {skipped_count}")

# Create the index AFTER data is inserted (with correct syntax)
print("\nCreating unique index...")
col.create_index(
    [("STATE", ASCENDING), ("DISTRICT", ASCENDING), ("assessment_year", ASCENDING)],
    unique=True,
    partialFilterExpression={
        "STATE": {"$exists": True, "$type": "string"},
        "DISTRICT": {"$exists": True, "$type": "string"},
        "assessment_year": {"$exists": True, "$type": "string"}
    },
    name="state_district_year_unique"
)

print("\nAll done!")
print(f"Total documents in collection: {col.count_documents({})}")