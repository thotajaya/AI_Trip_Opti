import pandas as pd
import os
import shutil
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain.schema import Document

# --- CONFIGURATION ---
PRICE_CSV = "data/price.csv"
SCHEDULE_CSV = "data/schedules.csv"    # Note: Using your spelling 'scdule.csv'
BUS_CSV = "data/buses.csv"
HOTEL_CSV = "data/oyo_hotels.csv"
DB_PATH = "./chroma_db"

# 1. Setup Embeddings
print("⚙️  Loading Embedding Model...")
embedding_function = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# 2. Clear Old Database (Critical for a fresh start)
if os.path.exists(DB_PATH):
    shutil.rmtree(DB_PATH)
    print(f"🧹 Cleared old database at {DB_PATH}")

documents = []

# ==========================================
# PART A: TRAINS (Merge Price & Schedule -> Compress by Route)
# ==========================================
if os.path.exists(PRICE_CSV) and os.path.exists(SCHEDULE_CSV):
    print("🚂 Processing Train Data...")
    
    # Load Data
    price_df = pd.read_csv(PRICE_CSV)
    sched_df = pd.read_csv(SCHEDULE_CSV)

    # 1. Condense Prices: Merge different classes (SL, 3A, 2A) into one string per train
    def combine_classes(group):
        fares = []
        for _, row in group.iterrows():
            c_code = row.get('classCode', '?')
            fare = row.get('totalFare', 'N/A')
            fares.append(f"{c_code}: ₹{fare}")
        return " | ".join(fares)

    print("   ... Condensing train prices...")
    # Group by Train Number + Source + Dest
    price_condensed = price_df.groupby(['trainNumber', 'fromStnCode', 'toStnCode']).apply(combine_classes, include_groups=False).reset_index(name='PriceSummary')

    # 2. Merge Schedule with Condensed Prices
    # Joining on Train Number and Stations
    merged_df = pd.merge(
        sched_df, 
        price_condensed, 
        left_on=['trainNumber', 'stationFrom', 'stationTo'], 
        right_on=['trainNumber', 'fromStnCode', 'toStnCode'],
        how='left'
    )

    # 3. Aggregate by Route (Source -> Destination)
    # This combines ALL trains for a specific route into ONE document
    def aggregate_route_trains(group):
        train_list = []
        for _, row in group.iterrows():
            # Check Schedule Days (assuming 1/0 or Y/N)
            days = []
            # Checks for '1' or 'Y' or True
            if str(row.get('trainRunsOnMon', '')).upper() in ['1', 'Y', 'TRUE']: days.append("Mon")
            if str(row.get('trainRunsOnTue', '')).upper() in ['1', 'Y', 'TRUE']: days.append("Tue")
            if str(row.get('trainRunsOnWed', '')).upper() in ['1', 'Y', 'TRUE']: days.append("Wed")
            if str(row.get('trainRunsOnThu', '')).upper() in ['1', 'Y', 'TRUE']: days.append("Thu")
            if str(row.get('trainRunsOnFri', '')).upper() in ['1', 'Y', 'TRUE']: days.append("Fri")
            if str(row.get('trainRunsOnSat', '')).upper() in ['1', 'Y', 'TRUE']: days.append("Sat")
            if str(row.get('trainRunsOnSun', '')).upper() in ['1', 'Y', 'TRUE']: days.append("Sun")
            
            day_str = ",".join(days) if days else "Daily/Check Sched"
            prices = row['PriceSummary'] if pd.notna(row['PriceSummary']) else "Check IRCTC"
            
            # Format: "Telangana Exp (#12702) [Mon,Tue] Prices: [SL: 400 | 3A: 1000]"
            info = f"{row.get('trainName', 'Unknown')} (#{row.get('trainNumber')}) Runs:[{day_str}] Fare:[{prices}]"
            train_list.append(info)
        
        return "  ||  ".join(train_list)

    print("   ... Aggregating trains by route...")
    final_routes = merged_df.groupby(['stationFrom', 'stationTo']).apply(aggregate_route_trains, include_groups=False).reset_index(name='AllTrains')

    # Create Chroma Documents for Trains
    for _, row in final_routes.iterrows():
        content = f"Trains from {row['stationFrom']} to {row['stationTo']}. Options: {row['AllTrains']}"
        doc = Document(
            page_content=content,
            metadata={
                "category": "train",
                "route": f"{row['stationFrom']}-{row['stationTo']}" # e.g. "SC-CSTM"
            }
        )
        documents.append(doc)
    print(f"   ✅ Added {len(final_routes)} Train Routes.")

# ==========================================
# PART B: BUSES (Compress by Route)
# ==========================================
if os.path.exists(BUS_CSV):
    print("🚌 Processing Bus Data...")
    bus_df = pd.read_csv(BUS_CSV)

    # Helper to combine all buses for one route
    def aggregate_buses(group):
        bus_list = []
        for _, row in group.iterrows():
            # Columns: Operator, Bus Type, Departure Time, price
            operator = row.get('Operator', 'Bus')
            b_type = row.get('Bus Type', 'AC')
            departs = row.get('Departure Time', 'N/A')
            price = row.get('price', 'N/A')
            
            info = f"{operator} ({b_type}) Dep: {departs} Price: ₹{price}"
            bus_list.append(info)
        return " || ".join(bus_list)

    # Group by Source -> Destination
    # Note: Ensure 'Source' and 'Destination' columns exist in buses.csv
    if 'Source' in bus_df.columns and 'Destination' in bus_df.columns:
        bus_routes = bus_df.groupby(['Source', 'Destination']).apply(aggregate_buses, include_groups=False).reset_index(name='AllBuses')

        for _, row in bus_routes.iterrows():
            content = f"Buses from {row['Source']} to {row['Destination']}. Options: {row['AllBuses']}"
            doc = Document(
                page_content=content,
                metadata={
                    "category": "bus",
                    "route": f"{row['Source']}-{row['Destination']}"
                }
            )
            documents.append(doc)
        print(f"   ✅ Added {len(bus_routes)} Bus Routes.")
    else:
        print("   ⚠️ Skipping Buses: 'Source' or 'Destination' column not found.")

# ==========================================
# PART C: HOTELS (Direct Mapping)
# ==========================================
if os.path.exists(HOTEL_CSV):
    print("🏨 Processing Hotel Data...")
    df_hotels = pd.read_csv(HOTEL_CSV)
    
    for _, row in df_hotels.iterrows():
        # Columns: Hotel_name, Location, Price, Discount, Rating
        name = row.get('Hotel_name', 'Unknown Hotel')
        location = row.get('Location', 'Unknown City')
        price = row.get('Price', 'N/A')
        rating = row.get('Rating', 'N/A')
        
        # We add 'Discount' to the text just in case
        discount = row.get('Discount', '')
        
        content = f"Hotel {name} in {location}. Price: {price}. Rating: {rating}. Discount: {discount}"
        
        doc = Document(
            page_content=content,
            metadata={
                "category": "hotel",
                "city": location
            }
        )
        documents.append(doc)
    print(f"   ✅ Added {len(df_hotels)} Hotels.")

# ==========================================
# PART D: SAVE TO DB
# ==========================================
if documents:
    print(f"💾 Saving {len(documents)} total documents to ChromaDB...")
    db = Chroma.from_documents(
        documents=documents,
        embedding=embedding_function,
        persist_directory=DB_PATH
    )
    print("🎉 Success! Database is populated and ready.")
else:
    print("❌ No documents found. Please check your CSV file paths.")