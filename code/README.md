# 🌟 AI Travel Architect

An intelligent trip planning application that creates personalized itineraries using AI, real-time data, and smart feasibility checks.

## ✨ Features

### 🎯 Core Functionality
- **AI-Powered Planning**: Uses Groq's LLaMA model for intelligent itinerary generation
- **Real-Time Data**: Fetches live flight prices and hotel information
- **Smart Validation**: Automatic feasibility checks based on budget and preferences
- **Interactive UI**: Modern, responsive design with glass morphism effects

### 🚀 Enhanced User Experience
- **Trip History**: Save and reload previous trip plans
- **Form Validation**: Real-time input validation with helpful error messages
- **City Autocomplete**: Smart city suggestions with popular destinations
- **Budget Slider**: Interactive budget selection with visual feedback
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile

### 🎨 Interactive Elements
- **Smooth Animations**: Fade-in effects and hover animations
- **Loading States**: Beautiful loading indicators with progress feedback
- **Error Handling**: Graceful error handling with user-friendly messages
- **Accessibility**: Keyboard navigation and screen reader support

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Lucide React** - Beautiful icons
- **Local Storage** - Trip history persistence

### Backend
- **FastAPI** - High-performance Python API
- **LangChain** - AI agent framework
- **Groq API** - LLaMA 3.3 70B model
- **ChromaDB** - Vector database for RAG
- **Pandas** - Data processing

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.8+
- **Groq API Key** (get from [Groq Console](https://console.groq.com/))

### 1. Clone & Setup
```bash
git clone <your-repo>
cd code
```

### 2. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
```

### 3. Environment Configuration
Create `backend/.env`:
```env
GROQ_API_KEY=your_groq_api_key_here
```

### 4. Initialize Data
```bash
# Build the vector database
python build_vector_db.py

# Verify data
python check_data.py
```

### 5. Frontend Setup
```bash
cd ../frontend
npm install
```

### 6. Start Everything
```bash
# From project root
./start.sh
```

Or manually:
```bash
# Terminal 1 - Backend
cd backend && python main.py

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

## 🌐 Access Your App

- **Frontend**: http://localhost:3000
- **Backend API**: http://127.0.0.1:8000
- **API Docs**: http://127.0.0.1:8000/docs

## 📱 How to Use

### 1. Plan a Trip
1. **Enter Details**: Source, destination, budget, duration
2. **Set Preferences**: Travel mode, accommodation type, interests
3. **Generate**: Click "Generate Itinerary" 
4. **Review**: Get your personalized travel plan

### 2. Advanced Features
- **Budget Slider**: Drag to set your budget visually
- **City Search**: Type to get autocomplete suggestions
- **Trip History**: Access your previous plans
- **Form Validation**: Get instant feedback on inputs

### 3. Example Usage
```
From: Hyderabad
To: Mumbai  
Budget: ₹25,000
Duration: 5 days
Travelers: 2
Travel Mode: Flight
Accommodation: Mid-range
Interests: Beaches, History, Food
```

## 🎨 UI Components

### Interactive Elements
- **BudgetSlider**: Visual budget selection with currency formatting
- **CityInput**: Autocomplete with popular Indian cities
- **TripHistory**: Save/load previous trips with local storage
- **FormValidation**: Real-time validation with error messages

### Styling Features
- **Glass Morphism**: Translucent cards with backdrop blur
- **Gradient Animations**: Dynamic color transitions
- **Hover Effects**: Smooth micro-interactions
- **Loading States**: Engaging loading animations

## 🔧 Development

### Project Structure
```
code/
├── frontend/           # Next.js application
│   ├── app/           # App router pages
│   ├── components/    # Reusable UI components
│   └── public/        # Static assets
├── backend/           # FastAPI application
│   ├── data/         # CSV data files
│   ├── chroma_db/    # Vector database
│   └── tools.py      # AI agent tools
└── start.sh          # Development server script
```

### Key Files
- `frontend/app/page.tsx` - Main trip planning interface
- `frontend/components/BudgetSlider.tsx` - Interactive budget component
- `frontend/components/CityInput.tsx` - City autocomplete component
- `backend/main.py` - FastAPI server and AI agent
- `backend/tools.py` - Data search tools for AI

### Customization
- **Colors**: Modify Tailwind classes in components
- **Data**: Update CSV files in `backend/data/`
- **AI Prompts**: Edit prompts in `backend/main.py`
- **Styling**: Customize CSS in `frontend/app/globals.css`

## 🐛 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Kill processes on ports 3000 and 8000
lsof -ti:3000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
```

**Backend Connection Failed**
- Verify backend is running on port 8000
- Check GROQ_API_KEY in `.env` file
- Ensure vector database is built

**Frontend Build Errors**
```bash
cd frontend
rm -rf .next node_modules
npm install
npm run dev
```

**Missing Dependencies**
```bash
# Backend
cd backend && pip install -r requirements.txt

# Frontend  
cd frontend && npm install
```

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Deploy to Vercel
```

### Backend (Railway/Render)
```bash
cd backend
# Add Procfile: web: python main.py
# Deploy to your preferred platform
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **Groq** for the powerful LLaMA API
- **Next.js** team for the amazing framework
- **Tailwind CSS** for the utility-first approach
- **LangChain** for the AI agent framework

---

**Built with ❤️ for smarter travel planning**