# 🤖 SalesBot AI — Sales Intelligence Platform

An AI-powered assistant that helps sales teams **close deals faster**. Built for the **Sales Bot** hackathon category.

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Tech Stack](https://img.shields.io/badge/FastAPI-Python-green) ![Tech Stack](https://img.shields.io/badge/Claude-AI-purple)

---

## ✨ Features

### 1. 💬 Lead Qualifier Chat
Conversational AI that scores and qualifies inbound leads using **BANT methodology** (Budget, Authority, Need, Timeline). Real-time scoring visualization with animated gauges.

### 2. 🔍 Real-time Prospect Research
Web search integration (Tavily API) that pulls live company info, news, and pain points before a sales call. AI analyzes results into actionable intelligence.

### 3. ✉️ Personalized Outreach Generator
Generates tailored cold emails and follow-ups based on prospect profile. Supports 4 tones: Consultative, Formal, Casual, and Challenger.

### 4. 🛡️ Objection Handler
AI trained on common sales objections — instantly surfaces the best response to "too expensive", "not now", etc. Includes confidence scoring and alternative responses.

### 5. 📋 Call Summary & CRM Notes
Paste a call transcript → AI extracts key points, pain points, next steps, deal stage, sentiment, and formats CRM-ready notes with one-click copy.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.10+
- **Anthropic API Key** ([get one here](https://console.anthropic.com))
- **Tavily API Key** (optional, for live web search — [get one here](https://tavily.com))

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Run the server
python main.py
```

The API will be available at `http://localhost:8000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies (already done if you ran npm install)
npm install

# Start dev server
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | Your Anthropic API key for Claude |
| `TAVILY_API_KEY` | ❌ | Tavily API key for web search (falls back to mock data) |
| `FIREBASE_CREDENTIALS_PATH` | ❌ | Path to Firebase service account JSON |
| `FIREBASE_PROJECT_ID` | ❌ | Firebase project ID |

---

## 🏗️ Architecture

```
Frontend (React + Vite)  ←→  Backend (FastAPI)  ←→  Claude API
                                    ↓                    ↓
                              Firebase/In-Memory    Tavily Search
```

- **Frontend**: React 18, React Router, Lucide Icons, custom CSS design system
- **Backend**: FastAPI with async routes, Pydantic validation, modular prompt engineering
- **AI**: Claude claude-sonnet-4 via Anthropic SDK with structured JSON outputs
- **Data**: Firebase Firestore with automatic in-memory fallback
- **Search**: Tavily API with mock data fallback

---

## 📁 Project Structure

```
├── frontend/           # React + Vite
│   └── src/
│       ├── components/ # Reusable UI components
│       ├── pages/      # Feature pages
│       ├── services/   # API client
│       └── utils/      # Helpers
│
├── backend/            # FastAPI
│   ├── routers/        # API endpoints per feature
│   ├── services/       # Claude, Search, Firebase
│   ├── prompts/        # Prompt engineering
│   └── models/         # Pydantic schemas
```

---

## 🎨 Design

- **Dark mode** with glassmorphism effects
- **Inter** font family
- **Animated** gauges, typing indicators, and micro-interactions
- **Responsive** layout with collapsible sidebar
- **Premium** aesthetic — gradient accents, glowing effects, smooth transitions
