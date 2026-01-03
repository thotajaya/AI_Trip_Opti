import pandas as pd
import os

def clean_and_merge():
    print("--- Starting Data Processing ---")

    # ==========================================
    # PART 1: PROCESS TRAINS
    # ==========================================
    print("Processing Trains...")
    
    # 1. Load the CSVs
    # Adjust filenames if yours are slightly different (e.g., 'price.csv' vs 'prices.csv')
    df_price = pd.read_csv("data/price_data.csv")
    df_schedule = pd.read_csv("data/schedules.csv")

    # 2. Merge to get Train Name
    # We join on 'trainNumber'. 
    # 'how=left' means we keep all price info, and just add names where matches are found.
    df_trains = pd.merge(df_price, df_schedule[['trainNumber', 'trainName']], on='trainNumber', how='left')

    # 3. Fill missing names (in case some trains don't have a name in schedule.csv)
    df_trains['trainName'] = df_trains['trainName'].fillna('Express Train')

    # 4. Create the "Sentence" for the AI
    # This matches your exact column names: 
    # trainNumber, trainName, fromStnCode, toStnCode, classCode, totalFare, duration
    df_trains['text_description'] = df_trains.apply(lambda row: (
        f"Train {row['trainNumber']} ({row['trainName']}) travels from {row['fromStnCode']} to {row['toStnCode']}. "
        f"Class: {row['classCode']}. "
        f"Price: {row['totalFare']} INR. "
        f"Duration: {row['duration']} minutes."
    ), axis=1)

    # Keep only the text column
    train_texts = df_trains[['text_description']]
    print(f"Processed {len(train_texts)} train routes.")

    # ==========================================
    # PART 2: PROCESS BUSES
    # ==========================================
    print("Processing Buses...")
    
    df_buses = pd.read_csv("data/buses.csv")

    # Your Bus Columns: Operator, Source, Destination, Bus Type, Departure Time, price
    df_buses['text_description'] = df_buses.apply(lambda row: (
        f"Bus operated by {row['Operator']} travels from {row['Source']} to {row['Destination']}. "
        f"Type: {row['Bus Type']}. "
        f"Departs at {row['Departure Time']}. "
        f"Price: {row['price']} INR. "
        f"Duration: {row['Travel Duration']}."
    ), axis=1)

    bus_texts = df_buses[['text_description']]
    print(f"Processed {len(bus_texts)} bus routes.")


    # 3. PROCESS HOTELS (Updated for OYO Dataset)
    print("Processing Hotels...")
    if os.path.exists("data/oyo_hotels.csv"): # <--- Make sure this matches your filename
        df_hotels = pd.read_csv("data/oyo_hotels.csv")
        
        # Clean column names (remove spaces like " Price" -> "Price")
        df_hotels.columns = df_hotels.columns.str.strip()
        
        # Fill missing values to prevent errors
        df_hotels['Discount'] = df_hotels['Discount'].fillna("0% off")
        df_hotels['Rating'] = df_hotels['Rating'].fillna("Not Rated")

        # Map YOUR columns: Hotel_name, Location, Price, Discount, Rating
        df_hotels['text_description'] = df_hotels.apply(lambda row: (
            f"Hotel {row['Hotel_name']} in {row['Location']}. "
            f"Rating: {row['Rating']}. Price: {row['Price']} INR. "
            f"Discount: {row['Discount']}."
        ), axis=1)
        
        hotel_texts = df_hotels[['text_description']]
    else:
        print("⚠️ Warning: oyo_hotels.csv not found. Skipping hotels.")
        hotel_texts = pd.DataFrame(columns=['text_description'])
        
    # ==========================================
    # PART 4: COMBINE & SAVE
    # ==========================================
    final_df = pd.concat([train_texts, bus_texts, hotel_texts], ignore_index=True)

    # Optional: Shuffle to mix data
    final_df = final_df.sample(frac=1).reset_index(drop=True)
    
    # Save to a new file
    output_path = "data/final_rag_data.csv"
    final_df.to_csv(output_path, index=False)
    
    print(f"--- SUCCESS! Saved {len(final_df)} rows to {output_path} ---")

if __name__ == "__main__":
    clean_and_merge()