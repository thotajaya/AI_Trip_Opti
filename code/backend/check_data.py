import pandas as pd
import os

file_path = "data/final_rag_data.csv"

if os.path.exists(file_path):
    print(f"✅ Found {file_path}")
    
    # Load the file
    df = pd.read_csv(file_path)
    total_rows = len(df)
    
    # Count how many rows contain the word "Hotel"
    # We convert to string to ensure no errors
    hotel_rows = df[df['text_description'].str.contains("Hotel", case=False, na=False)]
    hotel_count = len(hotel_rows)
    
    print(f"📊 Total Records in Database: {total_rows}")
    print(f"🏨 Total Hotels Found: {hotel_count}")
    
    if hotel_count > 0:
        print("\n✅ SUCCESS! Hotels are present. Here are 3 examples:")
        # Print first 3 hotels found
        for i, row in hotel_rows.head(3).iterrows():
            print(f"   - {row['text_description'][:150]}...") # Print first 150 chars
    else:
        print("\n❌ FAILURE: No hotels found in the final file.")
else:
    print(f"❌ Error: {file_path} does not exist. Did you run preprocess_data.py?")