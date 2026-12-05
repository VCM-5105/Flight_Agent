# Travel Agent AI - Minimal React + Vite + Tailwind Frontend

This is a clean, minimal React frontend for the **Multi-Agent Flight & Travel Planning System** built with **Vite**, **Tailwind CSS**, and **ESLint**.

It is currently running in **standalone mock mode** so you can preview, style, and test the user interface immediately without starting the backend.

---

## 🚀 1. How to Run the Frontend

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser at the URL shown in the terminal (usually `http://localhost:5173`).

---

## 🔌 2. Procedure to Connect to Your Backend (Whenever You're Ready)

Your current backend in `main.py` compiles a LangGraph state graph:
```python
app = graph.compile(checkpointer=checkpointer)
```
and accepts:
```python
{
    "messages": [HumanMessage(content=user_input)],
    "user_query": user_input,
    "flight_results": "",
    "hotel_results": "",
    "itinerary": "",
    "llm_calls": 0
}
```

To connect the frontend, follow these 3 simple steps:

### Step A: Expose an API endpoint in Python (using FastAPI)

1. Activate your Python virtual environment from the project root and install `fastapi` (if not already installed; `uvicorn` is already in `langgraph_env3`):
   ```powershell
   .\langgraph_env3\Scripts\Activate.ps1
   pip install fastapi
   ```

2. Ensure PostgreSQL is running and `.env` is configured (since importing `app` from `main.py` connects to `DATABASE_URL` on startup).

3. Create a lightweight API wrapper (e.g., `server.py` in the project root):

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_core.messages import HumanMessage
from main import app  # imports your compiled LangGraph app from main.py

api = FastAPI()

# Allow frontend requests
api.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TripRequest(BaseModel):
    user_query: str
    thread_id: str = "user_VCM"

@api.post("/api/plan-trip")
def plan_trip(req: TripRequest):
    config = {"configurable": {"thread_id": req.thread_id}}
    
    result = app.invoke(
        {
            "messages": [HumanMessage(content=req.user_query)],
            "user_query": req.user_query,
            "flight_results": "",
            "hotel_results": "",
            "itinerary": "",
            "llm_calls": 0
        },
        config=config
    )
    
    # Extract the final message content from the response
    final_text = ""
    if result.get("messages"):
        final_text = result["messages"][-1].content
    
    return {
        "user_query": result.get("user_query"),
        "flight_results": result.get("flight_results"),
        "hotel_results": result.get("hotel_results"),
        "itinerary": result.get("itinerary"),
        "final_response": final_text,
        "llm_calls": result.get("llm_calls", 0)
    }

# Run with: uvicorn server:api --reload --port 8000
```

### Step B: Enable Real API Calls in the Frontend

Open `frontend/src/services/api.js`:

1. Update `API_BASE_URL` if your backend port differs:
   ```javascript
   export const API_BASE_URL = "http://localhost:8000";
   ```

2. Uncomment the `fetch` block inside `runTravelAgent`:
   ```javascript
   const response = await fetch(`${API_BASE_URL}/api/plan-trip`, {
     method: "POST",
     headers: {
       "Content-Type": "application/json",
     },
     body: JSON.stringify({
       user_query: userQuery,
       thread_id: threadId,
     }),
   });

   if (!response.ok) {
     throw new Error(`API error: ${response.status} ${response.statusText}`);
   }

   return await response.json();
   ```

3. Remove or comment out the mock data section below it.

### Step C: Test the End-to-End Flow

1. Start your Python backend:
   ```bash
   uvicorn server:api --reload --port 8000
   ```
2. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```
3. Type a query in the frontend search bar and hit **Plan Trip**!

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── services/
│   │   └── api.js          # API service (contains mock & real fetch template)
│   ├── App.jsx             # Main UI component (Search, Agent Pipeline, Tabs)
│   ├── index.css           # Tailwind directives
│   └── main.jsx            # React root mount
├── .gitignore
├── eslint.config.js        # ESLint flat config
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js      # Tailwind configuration
├── vite.config.js          # Vite config with React plugin
└── README.md
```
