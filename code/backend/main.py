from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_groq import ChatGroq
from langchain.agents import AgentExecutor, create_react_agent
from langchain_core.prompts import PromptTemplate
from tools import search_flights, search_local_data
import os
import datetime
from dotenv import load_dotenv

# 1. Load keys
load_dotenv()

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Setup Brain
llm = ChatGroq(
    model_name="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0
)

# 3. Setup Tools
tools = [search_flights, search_local_data]

# 4. ReAct Prompt Template
template = """
Answer the following questions as best you can. You have access to the following tools:

{tools}

Use the following format:

Question: the input question you must answer
Thought: you should always think about what to do
Action: the action to take, should be one of [{tool_names}]
Action Input: the input to the action (MUST BE A VALID JSON STRING)
Observation: the result of the action
... (this Thought/Action/Action Input/Observation can repeat N times)
Thought: I now know the final answer
Final Answer: the final answer to the original input question

Begin!

Question: {input}
Thought:{agent_scratchpad}
"""

prompt = PromptTemplate.from_template(template)

# 5. Initialize Agent
agent = create_react_agent(llm, tools, prompt)
agent_executor = AgentExecutor(
    agent=agent, 
    tools=tools, 
    verbose=True,
    max_iterations=6,
    handle_parsing_errors=True
)

class TripRequest(BaseModel):
    source: str
    destination: str
    budget: int
    days: int
    preferences: str

@app.post("/plan_trip")
def plan_trip(req: TripRequest):
    today = datetime.date.today().strftime("%Y-%m-%d")
    
    # NOTICE: We use double curly braces {{ }} for AI instructions
    # and single curly braces { } for actual Python variables like req.source
    
    user_query = f"""
    You are a smart travel consultant. Today is {today}.
    User Request: Trip from {req.source} to {req.destination} for {req.days} days.
    Budget: {req.budget} INR.
    Preferences: {req.preferences}.

    --- CRITICAL TOOL RULES ---
    1. **IATA CODES ONLY:** When using 'search_flights', use 3-letter codes.
    2. **DATE FORMAT:** Dates must be strictly "YYYY-MM-DD".
    3. **NO DOUBLE CHECKING:** If you find a Hotel/Flight, DO NOT search again to confirm. Proceed.
    4. **DATA SOURCE RESTRICTION (CRITICAL):** - Use 'search_local_data' **ONLY** for Logistics (Trains, Buses, Hotels).
       - **NEVER** use 'search_local_data' for "Attractions", "Places to visit", or "Sightseeing". The database DOES NOT contain this. Use your own internal knowledge for attractions.

    --- STEP 1: SILENT FEASIBILITY CHECK ---
    (DO NOT CALL ANY TOOLS HERE).
    Thought: Mental check of budget vs days.

    --- STEP 2: REAL DATA GATHERING ---
    1. **Travel:** Call 'search_flights' (or 'search_local_data' for Bus/Train).
    2. **Accommodation:** Call 'search_local_data' for Hotels. 
    *(STOP SEARCHING DB HERE. Do not search for tourist spots).*

    --- STEP 3: ITINERARY GENERATION ---
    Create a Day-by-Day plan using your internal knowledge for attractions.
    
    --- STEP 4: FINANCIAL BREAKDOWN ---
    Calculate the total cost in a table.

    --- CRITICAL FINAL OUTPUT INSTRUCTIONS ---
    When you have the plan ready, you MUST use the exact format below.
    You MUST write "Final Answer:" before the content.
    
    Structure your response EXACTLY like this:
    
    Thought: I have generated the complete itinerary.
    Final Answer:
    # ✈️ Trip to {req.destination}
    
    **Day 1:**
    * **Stay:** {{real_hotel_name}}
    * **Morning:** Visit {{Place_1}}.
        - *Travel:* Approx distance from Hotel to {{Place_1}} is ~X km.
    * **Afternoon:** Visit {{Place_2}}.
        - *Travel:* Approx distance from {{Place_1}} to {{Place_2}} is ~Y km.
    
    (Repeat for all days...)

    **💰 Cost Breakdown:**
    | Item | Details | Cost (INR) |
    |---|---|---|
    | **Transport** | {{Flight/Train Name}} | {{Price}} |
    | **Stay** | {{Hotel Name}} (x {req.days - 1} nights) | {{Total Hotel Price}} |
    | **Food/Entry** | Estimated (~1000/day) | {1000 * req.days} |
    | **Local Travel**| Estimated Cabs/Metro | {500 * req.days} |
    | **TOTAL** | | **{{Sum_All_Above}}** |
    """
    response = agent_executor.invoke({"input": user_query})
    return {"plan": response["output"]}