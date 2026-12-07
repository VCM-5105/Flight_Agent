import uuid
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_core.messages import HumanMessage

from config import API_HOST, API_PORT, API_PLAN_ENDPOINT, CORS_ORIGINS
from main import app as travel_graph_app

api = FastAPI(title="TravelAgent AI API")

api.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TripRequest(BaseModel):
    user_query: str
    thread_id: str | None = None


@api.post(API_PLAN_ENDPOINT)
def plan_trip(req: TripRequest):
    query = req.user_query.strip()
    if not query:
        raise HTTPException(status_code=400, detail="user_query cannot be empty")

    thread_id = req.thread_id or str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}}

    result = travel_graph_app.invoke(
        {
            "messages": [HumanMessage(content=query)],
            "user_query": query,
            "flight_results": "",
            "hotel_results": "",
            "weather_results": "",
            "itinerary": "",
            "llm_calls": 0,
        },
        config=config,
    )

    final_text = result["messages"][-1].content if result.get("messages") else ""

    return {
        "thread_id": thread_id,
        "user_query": result.get("user_query", query),
        "flight_results": result.get("flight_results", ""),
        "hotel_results": result.get("hotel_results", ""),
        "weather_results": result.get("weather_results", ""),
        "itinerary": result.get("itinerary", ""),
        "final_response": final_text,
        "llm_calls": result.get("llm_calls", 0),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("server:api", host=API_HOST, port=API_PORT, reload=True)
