import os
import json
from dotenv import load_dotenv
from amadeus import Client, Location
from langchain.tools import tool
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

# 1. Load the keys
load_dotenv()

# 2. Setup Amadeus (Flights)
if os.getenv('AMADEUS_CLIENT_ID') and os.getenv('AMADEUS_CLIENT_SECRET'):
    amadeus = Client(
        client_id=os.getenv('AMADEUS_CLIENT_ID'),
        client_secret=os.getenv('AMADEUS_CLIENT_SECRET')
    )
else:
    amadeus = None

# 3. Setup RAG (Trains/Buses/Hotels)
embedding_function = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
db = Chroma(persist_directory="./chroma_db", embedding_function=embedding_function)


# --- Tool 1: Flight Search (Safe Version) ---
@tool
def search_flights(json_input: str):
    """
    Search for live flight prices.
    INPUT: A single JSON string containing 'origin', 'destination', and 'departure_date'.
    """
    if not amadeus:
        return "Error: Amadeus API keys are missing."

    try:
        # 1. Parse JSON
        clean_json = json_input.strip("`").strip("'").strip()
        params = json.loads(clean_json)
        
        origin = params.get("origin")
        destination = params.get("destination")
        date = params.get("departure_date")

        if not origin or not destination or not date:
            return "Error: Missing origin, destination, or date."

        # 2. Call Amadeus API
        response = amadeus.shopping.flight_offers_search.get(
            originLocationCode=origin,
            destinationLocationCode=destination,
            departureDate=date,
            adults=1,
            max=3,              # <--- CHANGED: Strictly limit API to top 3
            currencyCode="INR" 
        )
        
        # 3. Format Results (Safety Slice included)
        results = []
        # We slice [:3] again here just to be 100% sure we never send too much data
        for flight in response.data[:3]: 
            price_amount = flight['price']['total']
            currency = flight['price']['currency'] 
            airline = flight['validatingAirlineCodes'][0]
            
            # Fallback conversion if API ignores currencyCode request
            if currency == "EUR":
                converted_price = float(price_amount) * 91 
                results.append(f"Flight: {airline}, Price: {int(converted_price)} INR")
            else:
                results.append(f"Flight: {airline}, Price: {price_amount} {currency}")
        
        return "\n".join(results) if results else "No flights found."

    except json.JSONDecodeError:
        return f"Error: Input was not valid JSON. Received: {json_input}"
    except Exception as e:
        return f"Flight Search Error: {str(e)}"

# --- Tool 2: Local Search (RAG) ---
@tool
def search_local_data(query: str):
    """
    Search for Trains, Buses, and Hotels using local data.
    """
    try:
        # 1. Search DB
        results = db.similarity_search(query, k=3)
        
        # 2. Join Content
        info = "\n".join([doc.page_content for doc in results])
        
        # --- CRITICAL FIX: AGGRESSIVE TRUNCATION ---
        # 2500 characters is approx 600-700 tokens. 
        # This leaves plenty of room for the AI to think without hitting the 12k limit.
        MAX_CHARS = 2500
        if len(info) > MAX_CHARS:
            info = info[:MAX_CHARS] + "\n... [DATA TRUNCATED: Too many results]"
            
        return info if info else "No info found."
        
    except Exception as e:
        return f"RAG Error: {str(e)}"