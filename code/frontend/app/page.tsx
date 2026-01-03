"use client";

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  MapPin, 
  Calendar, 
  IndianRupee, 
  Plane, 
  Users, 
  Sparkles, 
  ArrowRight, 
  Loader2,
  Navigation,
  History,
  Trash2,
  Clock,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

interface TripHistory {
  id: string;
  source: string;
  destination: string;
  budget: number;
  days: number;
  travelMode: string;
  hotelType: string;
  interests: string;
  plan: string;
  timestamp: string;
}

export default function Home() {
  const router = useRouter();
  
  // State
  const [source, setSource] = useState("Hyderabad");
  const [destination, setDestination] = useState("Mumbai");
  const [budget, setBudget] = useState(25000);
  const [days, setDays] = useState(5);
  const [travelers, setTravelers] = useState(2);
  const [travelMode, setTravelMode] = useState("Any");
  const [hotelType, setHotelType] = useState("Any");
  const [interests, setInterests] = useState("");
  
  // UI State
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [tripHistory, setTripHistory] = useState<TripHistory[]>([]);
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});

  // Load History on Mount
  useEffect(() => {
    const saved = localStorage.getItem('tripHistory');
    if (saved) {
      setTripHistory(JSON.parse(saved));
    }
  }, []);

  // Save to History
  const saveTripToHistory = (tripData: Omit<TripHistory, 'id' | 'timestamp'>) => {
    const newTrip: TripHistory = {
      ...tripData,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    };
    // Keep last 5 trips
    const updated = [newTrip, ...tripHistory.slice(0, 4)];
    setTripHistory(updated);
    localStorage.setItem('tripHistory', JSON.stringify(updated));
  };

  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    if (!source.trim()) errors.source = 'Source city is required';
    if (!destination.trim()) errors.destination = 'Destination city is required';
    if (source.toLowerCase() === destination.toLowerCase()) errors.destination = 'Source and destination cannot be the same';
    if (budget < 1000) errors.budget = 'Budget should be at least ₹1,000';
    if (days < 1 || days > 30) errors.days = 'Duration 1-30 days';
    if (travelers < 1 || travelers > 10) errors.travelers = 'Travelers 1-10';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlanTrip = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    setPlan(""); // Clear previous plan
    setFormErrors({});
    setShowHistory(false);

    const combinedPreferences = `Travel Mode: ${travelMode}. Stay: ${hotelType}. Travelers: ${travelers}. Interests: ${interests}`;

    try {
      const response = await fetch("http://127.0.0.1:8000/plan_trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          destination,
          budget: Number(budget),
          days: Number(days),
          preferences: combinedPreferences,
        }),
      });

      const data = await response.json();
      const generatedPlan = data.plan || "⚠️ No plan generated. The server might be overloaded or encountered an error.";
      
      setPlan(generatedPlan);

      if (data.plan) {
        saveTripToHistory({
          source,
          destination,
          budget,
          days,
          travelMode,
          hotelType,
          interests,
          plan: generatedPlan
        });
      }
    } catch (error) {
      console.error("Error:", error);
      setPlan("❌ Failed to connect to the server. Is the backend running?");
    }

    setLoading(false);
  };

  const loadTripFromHistory = (trip: TripHistory) => {
    setSource(trip.source);
    setDestination(trip.destination);
    setBudget(trip.budget);
    setDays(trip.days);
    setTravelMode(trip.travelMode);
    setHotelType(trip.hotelType);
    setInterests(trip.interests);
    setShowHistory(false);
    setPlan(trip.plan);
    // Scroll to results
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const deleteTripFromHistory = (id: string) => {
    const updated = tripHistory.filter(trip => trip.id !== id);
    setTripHistory(updated);
    localStorage.setItem('tripHistory', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-slate-800 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-down">
          <div className="inline-flex items-center justify-center p-4 mb-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-200">
            <Plane className="w-10 h-10 text-white transform -rotate-45" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600 mb-4">
            AI Trip Optimizer
          </h1>
          <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto">
            Design your perfect journey with smart, data-driven recommendations.
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-zinc-100 overflow-hidden mb-8 transition-all hover:shadow-2xl hover:shadow-slate-200/60">
          <div className="p-8 md:p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              
              {/* Source */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">From</label>
                <div className="relative group">
                  <Navigation className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${formErrors.source ? 'border-red-400 bg-red-50' : ''}`}
                    placeholder="Departure City"
                  />
                </div>
                {formErrors.source && <p className="text-red-500 text-xs mt-1">{formErrors.source}</p>}
              </div>

              {/* Destination */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">To</label>
                <div className="relative group">
                  <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${formErrors.destination ? 'border-red-400 bg-red-50' : ''}`}
                    placeholder="Destination City"
                  />
                </div>
                {formErrors.destination && <p className="text-red-500 text-xs mt-1">{formErrors.destination}</p>}
              </div>

              {/* Budget */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Budget</label>
                <div className="relative group">
                  <IndianRupee className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-green-600 transition-colors" />
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                  />
                </div>
                {formErrors.budget && <p className="text-red-500 text-xs mt-1">{formErrors.budget}</p>}
              </div>

              {/* Days */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Duration (Days)</label>
                <div className="relative group">
                  <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="number"
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                {formErrors.days && <p className="text-red-500 text-xs mt-1">{formErrors.days}</p>}
              </div>

              {/* Travelers */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Travelers</label>
                <div className="relative group">
                  <Users className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="number"
                    value={travelers}
                    onChange={(e) => setTravelers(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              {/* Travel Mode */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Preferred Mode</label>
                <select
                  value={travelMode}
                  onChange={(e) => setTravelMode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="Any">Any Mode</option>
                  <option value="Flight">Flight ✈️</option>
                  <option value="Train">Train 🚆</option>
                  <option value="Bus">Bus 🚌</option>
                </select>
              </div>

              {/* Hotel Type */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Accommodation</label>
                <select
                  value={hotelType}
                  onChange={(e) => setHotelType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="Any">Any Type</option>
                  <option value="Luxury">Luxury ⭐⭐⭐⭐⭐</option>
                  <option value="Mid-range">Mid-range ⭐⭐⭐</option>
                  <option value="Budget">Budget / Hostel 🎒</option>
                </select>
              </div>

              {/* Interests */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Interests</label>
                <div className="relative group">
                  <Sparkles className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-yellow-500 transition-colors" />
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="Beaches, History, Food..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handlePlanTrip}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:-translate-y-1 shadow-lg shadow-blue-500/30 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Plan...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Plan My Trip
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
              
              {tripHistory.length > 0 && (
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="px-6 py-4 bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-xl text-slate-600 font-semibold transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <History className="w-5 h-5" />
                  <span className="hidden sm:inline">Recents</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Trip History Panel */}
        {showHistory && tripHistory.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-zinc-100 p-6 mb-8 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <History className="w-5 h-5 text-blue-500" />
                Recent Plans
              </h2>
              <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-slate-600 p-2">✕</button>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              {tripHistory.map((trip) => (
                <div key={trip.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 hover:shadow-md transition-all group relative">
                  <div className="flex justify-between items-start">
                    <div onClick={() => loadTripFromHistory(trip)} className="cursor-pointer flex-1">
                      <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
                        <span>{trip.source}</span>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                        <span>{trip.destination}</span>
                      </div>
                      <div className="text-sm text-slate-500 mt-1 flex items-center gap-3">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {trip.days} Days</span>
                        <span className="flex items-center gap-1"><IndianRupee className="w-3 h-3" /> {trip.budget}</span>
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); deleteTripFromHistory(trip.id); }} className="text-slate-300 hover:text-red-500 transition-colors p-2">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results Section */}
        {plan && (
          <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden animate-fade-in-up">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 md:p-8 text-white">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold">Your plan</h2>
                  <p className="text-blue-100 mt-1 flex items-center gap-2 text-sm md:text-base">
                    {source} <ArrowRight className="w-4 h-4" /> {destination} • {days} Days • ₹{budget.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="p-6 md:p-10">
              {/* MARKDOWN RENDERER */}
              <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]} // <--- CRITICAL FOR TABLES
                  components={{
                    // Headers
                    h1: ({children}) => <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-6 mt-8 border-b pb-4 border-slate-100">{children}</h1>,
                    h2: ({children}) => <h2 className="text-xl md:text-2xl font-bold text-indigo-700 mb-4 mt-8 flex items-center gap-2">{children}</h2>,
                    h3: ({children}) => <h3 className="text-lg font-bold text-slate-700 mb-3 mt-6">{children}</h3>,
                    
                    // Body text
                    p: ({children}) => <p className="mb-4 text-slate-600">{children}</p>,
                    strong: ({children}) => <strong className="font-bold text-slate-800">{children}</strong>,
                    
                    // Lists
                    ul: ({children}) => <ul className="mb-4 space-y-2 list-none">{children}</ul>,
                    li: ({children}) => (
                      <li className="flex items-start gap-3 mb-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                        <span>{children}</span>
                      </li>
                    ),

                    // TABLES (The Magic Part)
                    table: ({children}) => (
                      <div className="overflow-x-auto my-8 rounded-xl border border-slate-200 shadow-sm">
                        <table className="w-full text-left border-collapse bg-white text-sm md:text-base">{children}</table>
                      </div>
                    ),
                    thead: ({children}) => <thead className="bg-slate-50 border-b border-slate-200">{children}</thead>,
                    tbody: ({children}) => <tbody className="divide-y divide-slate-100">{children}</tbody>,
                    tr: ({children}) => <tr className="hover:bg-slate-50 transition-colors group">{children}</tr>,
                    th: ({children}) => <th className="p-4 font-bold text-slate-700 whitespace-nowrap">{children}</th>,
                    td: ({children}) => <td className="p-4 text-slate-600 align-top">{children}</td>,
                    
                    // Code/Pre
                    code: ({children}) => <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm font-mono text-pink-600">{children}</code>,
                    
                    // Blockquote
                    blockquote: ({children}) => (
                      <blockquote className="border-l-4 border-indigo-500 pl-4 py-1 my-6 bg-indigo-50/50 rounded-r-lg italic text-slate-700">
                        {children}
                      </blockquote>
                    )
                  }}
                >
                  {plan}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}